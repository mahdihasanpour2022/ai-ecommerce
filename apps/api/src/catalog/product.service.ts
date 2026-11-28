import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import {
  productSpecificationsToDto,
  resolveMainSpecifications,
  type CreateProductInput,
  type InitialVariantInput,
  type ProductDetailDto,
  type ProductImageMetadataDto,
  type ProductListQuery,
  type ProductListResponseDto,
  type ProductSpecifications,
  type ProductSummaryDto,
  type ProductVariantResponseDto,
  type UpdateProductInput,
  type VariantInput,
  type VariantUpdateInput,
} from './product.dto.js';
import {
  ProductError,
  mapProductPersistenceError,
  type ProductPersistenceOperation,
} from './product.errors.js';
import type {
  ProductDetailRecord,
  ProductSummaryRecord,
  ProductTransaction,
} from './product.repository.js';
import { ProductRepository } from './product.repository.js';
import { ProductImageStorage } from './product-image.storage.js';
import { mainSpecificationsFromKeys, persistedSpecifications } from './product-specification.js';

@Injectable()
export class ProductService {
  constructor(
    private readonly repository: ProductRepository,
    private readonly imageStorage: ProductImageStorage,
  ) {}

  async list(query: ProductListQuery): Promise<ProductListResponseDto> {
    const result = await this.repository.list(query);
    if (!result.categoryExists) throw new ProductError('CATEGORY_NOT_FOUND');
    return {
      items: result.rows.map(toProductSummaryDto),
      page: query.page,
      pageSize: query.pageSize,
      totalItems: result.totalItems,
      totalPages: Math.ceil(result.totalItems / query.pageSize),
    };
  }

  async detail(id: string): Promise<ProductDetailDto> {
    const product = await this.repository.detail(id);
    if (product === null) throw new ProductError('PRODUCT_NOT_FOUND');
    return toProductDetailDto(product);
  }

  async create(input: CreateProductInput): Promise<ProductDetailDto> {
    const variants: VariantInput[] = input.variants.map((variant) => ({
      ...variant,
      sku: generateVariantSku(),
    }));
    assertVariantSet(variants);
    return this.runMutation('create-product', () =>
      this.repository.transaction(async (transaction) => {
        if (!(await this.repository.categoryExists(transaction, input.categoryId))) {
          throw new ProductError('CATEGORY_NOT_FOUND');
        }
        const product = await transaction.product.create({
          data: {
            name: input.name,
            description: input.description,
            tag: input.tag,
            originalPriceRial: input.originalPriceRial,
            discountPercent: input.discountPercent,
            categoryId: input.categoryId,
            specifications: input.specifications,
            mainSpecKeys: Object.keys(input.mainSpecs),
          },
          select: { id: true },
        });
        for (const variant of variants) {
          await this.insertVariant(transaction, product.id, variant);
        }
        return toProductDetailDto(await this.requiredAggregate(transaction, product.id));
      }),
    );
  }

  async update(id: string, input: UpdateProductInput): Promise<ProductDetailDto> {
    return this.runMutation('update-product', () =>
      this.repository.transaction(async (transaction) => {
        if (!(await this.repository.lockProduct(transaction, id))) {
          throw new ProductError('PRODUCT_NOT_FOUND');
        }
        const existing = await this.requiredAggregate(transaction, id);
        assertProductMutationAllowed(existing, input);
        const specificationUpdate = productSpecificationUpdate(existing, input);
        if (
          input.categoryId !== undefined &&
          !(await this.repository.categoryExists(transaction, input.categoryId))
        ) {
          throw new ProductError('CATEGORY_NOT_FOUND');
        }
        await transaction.product.update({
          where: { id },
          data: {
            ...(input.name === undefined ? {} : { name: input.name }),
            ...(input.description === undefined ? {} : { description: input.description }),
            ...(input.tag === undefined ? {} : { tag: input.tag }),
            ...(input.originalPriceRial === undefined
              ? {}
              : { originalPriceRial: input.originalPriceRial }),
            ...(input.discountPercent === undefined
              ? {}
              : { discountPercent: input.discountPercent }),
            ...(input.categoryId === undefined ? {} : { categoryId: input.categoryId }),
            ...(input.status === undefined ? {} : { status: input.status }),
            ...specificationUpdate,
          },
        });
        const updated = await this.requiredAggregate(transaction, id);
        if (updated.status === 'ACTIVE') assertActiveProductComplete(updated);
        return toProductDetailDto(updated);
      }),
    );
  }

  async delete(id: string): Promise<void> {
    await this.retryImageCleanup();
    const cleanups = await this.runMutation('delete-product', () =>
      this.repository.transaction(async (transaction) => {
        if (!(await this.repository.lockProduct(transaction, id))) {
          throw new ProductError('PRODUCT_NOT_FOUND');
        }
        const images = await transaction.productImage.findMany({
          where: { productId: id },
          select: { id: true, storageKey: true },
          orderBy: { position: 'asc' },
        });
        const cleanups: Array<{ readonly id: string; readonly storageKey: string }> = [];
        for (const image of images) {
          const cleanup = await transaction.productImageCleanup.create({
            data: { storageKey: image.storageKey },
            select: { id: true },
          });
          cleanups.push({ id: cleanup.id, storageKey: image.storageKey });
        }
        const variants = await transaction.productVariant.findMany({
          where: { productId: id },
          select: { id: true },
        });
        await transaction.productImage.deleteMany({ where: { productId: id } });
        await transaction.inventory.deleteMany({
          where: { variantId: { in: variants.map(({ id: variantId }) => variantId) } },
        });
        await transaction.productVariant.deleteMany({ where: { productId: id } });
        await transaction.product.delete({ where: { id } });
        return cleanups;
      }),
    );
    for (const cleanup of cleanups) await this.finishImageCleanup(cleanup);
  }

  async createVariant(
    productId: string,
    input: InitialVariantInput,
  ): Promise<ProductVariantResponseDto> {
    const variant: VariantInput = { ...input, sku: generateVariantSku() };
    return this.runMutation('create-variant', () =>
      this.repository.transaction(async (transaction) => {
        if (!(await this.repository.lockProduct(transaction, productId))) {
          throw new ProductError('PRODUCT_NOT_FOUND');
        }
        const existing = await this.requiredAggregate(transaction, productId);
        if (existing.status === 'ARCHIVED') {
          throw new ProductError('PRODUCT_LIFECYCLE_CONFLICT');
        }
        await this.insertVariant(transaction, productId, variant);
        const updated = await this.requiredAggregate(transaction, productId);
        assertVariantMode(updated);
        if (updated.status === 'ACTIVE') assertActiveProductComplete(updated);
        return requiredVariant(updated, undefined, variant.sku);
      }),
    );
  }

  async updateVariant(
    variantId: string,
    input: VariantUpdateInput,
  ): Promise<ProductVariantResponseDto> {
    return this.runMutation('update-variant', () =>
      this.repository.transaction(async (transaction) => {
        const candidate = await transaction.productVariant.findUnique({
          where: { id: variantId },
          select: { productId: true },
        });
        if (candidate === null) throw new ProductError('PRODUCT_VARIANT_NOT_FOUND');
        if (!(await this.repository.lockProduct(transaction, candidate.productId))) {
          throw new ProductError('PRODUCT_NOT_FOUND');
        }
        const existing = await this.requiredAggregate(transaction, candidate.productId);
        if (existing.status === 'ARCHIVED') {
          throw new ProductError('PRODUCT_LIFECYCLE_CONFLICT');
        }
        if (!existing.variants.some((variant) => variant.id === variantId)) {
          throw new ProductError('PRODUCT_VARIANT_NOT_FOUND');
        }
        await transaction.productVariant.update({
          where: { id: variantId },
          data: {
            ...(input.sku === undefined ? {} : { sku: input.sku }),
            ...(input.size === undefined ? {} : { size: input.size, sizeKey: input.sizeKey }),
            ...(input.color === undefined ? {} : { color: input.color, colorKey: input.colorKey }),
            ...(input.isActive === undefined ? {} : { isActive: input.isActive }),
          },
        });
        const updated = await this.requiredAggregate(transaction, candidate.productId);
        assertVariantMode(updated);
        if (updated.status === 'ACTIVE') {
          if (!updated.variants.some((variant) => variant.isActive)) {
            throw new ProductError('VARIANT_MODE_CONFLICT');
          }
          assertActiveProductComplete(updated);
        }
        return requiredVariant(updated, variantId);
      }),
    );
  }

  async deleteVariant(variantId: string): Promise<void> {
    await this.retryImageCleanup();
    const cleanup = await this.runMutation('delete-variant', () =>
      this.repository.transaction(async (transaction) => {
        const candidate = await transaction.productVariant.findUnique({
          where: { id: variantId },
          select: {
            productId: true,
            isActive: true,
            image: { select: { id: true, storageKey: true, position: true } },
          },
        });
        if (candidate === null) throw new ProductError('PRODUCT_VARIANT_NOT_FOUND');
        if (!(await this.repository.lockProduct(transaction, candidate.productId))) {
          throw new ProductError('PRODUCT_NOT_FOUND');
        }
        const existing = await this.requiredAggregate(transaction, candidate.productId);
        if (existing.status === 'ARCHIVED') {
          throw new ProductError('PRODUCT_LIFECYCLE_CONFLICT');
        }
        if (existing.variants.length <= 1) throw new ProductError('PRODUCT_VARIANT_REQUIRED');
        if (
          existing.status === 'ACTIVE' &&
          candidate.isActive &&
          existing.variants.filter((variant) => variant.isActive).length <= 1
        ) {
          throw new ProductError('PRODUCT_VARIANT_REQUIRED');
        }

        // تصویر و موجودی وابسته پیش از حذف واریانت پاک و ترتیب تصاویر فشرده می‌شود.
        let pendingCleanup: { readonly id: string; readonly storageKey: string } | undefined;
        if (candidate.image !== null) {
          const row = await transaction.productImageCleanup.create({
            data: { storageKey: candidate.image.storageKey },
            select: { id: true },
          });
          pendingCleanup = { id: row.id, storageKey: candidate.image.storageKey };
          await transaction.$executeRawUnsafe(
            'SET CONSTRAINTS product_images_product_id_position_key DEFERRED',
          );
          await transaction.productImage.delete({ where: { id: candidate.image.id } });
          const laterImages = await transaction.productImage.findMany({
            where: { productId: candidate.productId, position: { gt: candidate.image.position } },
            select: { id: true, position: true },
            orderBy: { position: 'asc' },
          });
          for (const image of laterImages) {
            await transaction.productImage.update({
              where: { id: image.id },
              data: { position: image.position - 1 },
            });
          }
          await transaction.product.update({
            where: { id: candidate.productId },
            data: { imageVersion: { increment: 1 } },
          });
        }
        await transaction.inventory.deleteMany({ where: { variantId } });
        await transaction.productVariant.delete({ where: { id: variantId } });
        const updated = await this.requiredAggregate(transaction, candidate.productId);
        if (updated.status === 'ACTIVE') assertActiveProductComplete(updated);
        return pendingCleanup;
      }),
    );
    if (cleanup !== undefined) await this.finishImageCleanup(cleanup);
  }

  private async insertVariant(
    transaction: ProductTransaction,
    productId: string,
    input: VariantInput,
  ): Promise<void> {
    const variant = await transaction.productVariant.create({
      data: {
        productId,
        sku: input.sku,
        size: input.size,
        sizeKey: input.sizeKey,
        color: input.color,
        colorKey: input.colorKey,
        isActive: input.isActive,
      },
      select: { id: true },
    });
    await transaction.inventory.create({
      data: { variantId: variant.id, onHandQuantity: input.onHandQuantity },
    });
  }

  private async requiredAggregate(
    transaction: ProductTransaction,
    productId: string,
  ): Promise<ProductDetailRecord> {
    const product = await this.repository.aggregate(transaction, productId);
    if (product === null) throw new ProductError('PRODUCT_NOT_FOUND');
    return product;
  }

  private async runMutation<T>(
    operation: ProductPersistenceOperation,
    work: () => Promise<T>,
  ): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof ProductError) throw error;
      const mapped = mapProductPersistenceError(error, operation);
      if (mapped !== undefined) throw mapped;
      throw error;
    }
  }

  private async finishImageCleanup(cleanup: {
    readonly id: string;
    readonly storageKey: string;
  }): Promise<void> {
    try {
      await this.imageStorage.discard(cleanup.storageKey);
      await this.repository.deleteImageCleanup(cleanup.id);
    } catch {
      await this.repository.markImageCleanupFailure(cleanup.id).catch(() => undefined);
    }
  }

  private async retryImageCleanup(): Promise<void> {
    for (const cleanup of await this.repository.pendingImageCleanups()) {
      await this.finishImageCleanup(cleanup);
    }
  }
}

export function generateVariantSku(): string {
  return `SKU-${randomUUID().replaceAll('-', '').toUpperCase()}`;
}

function assertProductMutationAllowed(
  product: ProductDetailRecord,
  input: UpdateProductInput,
): void {
  if (product.status !== 'ARCHIVED') return;
  if (
    input.status !== 'DRAFT' ||
    input.name !== undefined ||
    input.description !== undefined ||
    input.tag !== undefined ||
    input.originalPriceRial !== undefined ||
    input.discountPercent !== undefined ||
    input.categoryId !== undefined ||
    input.specifications !== undefined ||
    input.mainSpecs !== undefined
  ) {
    throw new ProductError('PRODUCT_LIFECYCLE_CONFLICT');
  }
}

function assertVariantSet(variants: readonly VariantInput[]): void {
  const skus = new Set<string>();
  const combinations = new Set<string>();
  for (const variant of variants) {
    if (skus.has(variant.sku)) throw new ProductError('SKU_CONFLICT');
    skus.add(variant.sku);
    const combination = JSON.stringify([variant.sizeKey, variant.colorKey]);
    if (combinations.has(combination)) {
      throw new ProductError('VARIANT_COMBINATION_CONFLICT');
    }
    combinations.add(combination);
  }
  const active = variants.filter((variant) => variant.isActive);
  assertActiveVariantMode(active);
}

function assertVariantMode(product: ProductDetailRecord): void {
  assertActiveVariantMode(product.variants.filter((variant) => variant.isActive));
}

function assertActiveVariantMode(
  variants: ReadonlyArray<{ readonly size: string | null; readonly color: string | null }>,
): void {
  if (variants.some((variant) => variant.size === null || variant.color === null)) {
    throw new ProductError('VARIANT_MODE_CONFLICT');
  }
}

function assertActiveProductComplete(product: ProductDetailRecord): void {
  const active = product.variants.filter((variant) => variant.isActive);
  if (
    product.description === null ||
    active.length === 0 ||
    active.some((variant) => variant.inventory === null || variant.image === null)
  ) {
    throw new ProductError('PRODUCT_ACTIVATION_INCOMPLETE');
  }
  assertActiveVariantMode(active);
}

function safeRial(value: bigint): number {
  const numberValue = Number(value);
  if (!Number.isSafeInteger(numberValue)) throw new Error('Persisted rial value is not JSON-safe.');
  return numberValue;
}

function safeTotal(values: readonly number[]): number {
  const total = values.reduce((sum, value) => sum + BigInt(value), 0n);
  const numberValue = Number(total);
  if (!Number.isSafeInteger(numberValue)) {
    throw new Error('Persisted Inventory aggregate is not JSON-safe.');
  }
  return numberValue;
}

function toImageDto(image: ProductDetailRecord['images'][number]): ProductImageMetadataDto {
  return {
    id: image.id,
    variantId: image.variantId,
    mediaType: image.mediaType,
    byteSize: image.byteSize,
    width: image.width,
    height: image.height,
    position: image.position,
    createdAt: image.createdAt.toISOString(),
    updatedAt: image.updatedAt.toISOString(),
  };
}

function toVariantDto(variant: ProductDetailRecord['variants'][number]): ProductVariantResponseDto {
  if (variant.inventory === null) throw new Error('Persisted Variant Inventory is missing.');
  return {
    id: variant.id,
    productId: variant.productId,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    isActive: variant.isActive,
    inventory: variant.inventory,
    image: variant.image === null ? null : toImageDto(variant.image),
    createdAt: variant.createdAt.toISOString(),
    updatedAt: variant.updatedAt.toISOString(),
  };
}

function requiredVariant(
  product: ProductDetailRecord,
  id?: string,
  sku?: string,
): ProductVariantResponseDto {
  const variant = product.variants.find(
    (candidate) =>
      (id !== undefined && candidate.id === id) || (sku !== undefined && candidate.sku === sku),
  );
  if (variant === undefined) throw new Error('Persisted Variant is unavailable after mutation.');
  return toVariantDto(variant);
}

function toProductDetailDto(product: ProductDetailRecord): ProductDetailDto {
  const specifications = persistedSpecifications(product.specifications);
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    tag: product.tag,
    originalPriceRial: safeRial(product.originalPriceRial),
    finalPriceRial: finalPriceRial(product.originalPriceRial, product.discountPercent),
    discountPercent: product.discountPercent,
    currency: 'IRR',
    category: product.category,
    status: product.status,
    rate: product.rate,
    imageVersion: product.imageVersion,
    specifications: productSpecificationsToDto(specifications),
    mainSpecs: productSpecificationsToDto(
      mainSpecificationsFromKeys(specifications, product.mainSpecKeys),
    ),
    variants: product.variants.map(toVariantDto),
    images: product.images.map(toImageDto),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

function toProductSummaryDto(product: ProductSummaryRecord): ProductSummaryDto {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    tag: product.tag,
    category: product.category,
    status: product.status,
    variantCount: product.variants.length,
    activeVariantCount: product.variants.filter((variant) => variant.isActive).length,
    sizes: uniqueLabels(product.variants.map((variant) => variant.size)),
    colors: uniqueLabels(product.variants.map((variant) => variant.color)),
    mainImage:
      product.variants[0]?.image === null || product.variants[0]?.image === undefined
        ? null
        : toImageDto(product.variants[0].image),
    originalPriceRial: safeRial(product.originalPriceRial),
    finalPriceRial: finalPriceRial(product.originalPriceRial, product.discountPercent),
    discountPercent: product.discountPercent,
    currency: 'IRR',
    totalOnHandQuantity: safeTotal(
      product.variants.map((variant) => {
        if (variant.inventory === null) throw new Error('Persisted Variant Inventory is missing.');
        return variant.inventory.onHandQuantity;
      }),
    ),
    rate: product.rate,
    mainSpecs: productSpecificationsToDto(product.mainSpecs),
    specificationCount: product.specificationCount,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

// replacement هر مجموعه را اعمال و از حذف ضمنی کلید اصلی در PATCH جلوگیری می‌کند.
function productSpecificationUpdate(
  product: ProductDetailRecord,
  input: UpdateProductInput,
): { readonly specifications?: ProductSpecifications; readonly mainSpecKeys?: string[] } {
  if (input.specifications === undefined && input.mainSpecs === undefined) return {};
  const currentSpecifications = persistedSpecifications(product.specifications);
  const specifications = input.specifications ?? currentSpecifications;
  const mainSpecs =
    input.mainSpecs === undefined
      ? retainedMainSpecifications(specifications, product.mainSpecKeys)
      : resolveMainSpecifications(specifications, input.mainSpecs);
  return {
    ...(input.specifications === undefined ? {} : { specifications }),
    mainSpecKeys: Object.keys(mainSpecs),
  };
}

// انتخاب‌های اصلی فعلی را نگه می‌دارد و حذف کلیدشان از specifications را با خطای امن رد می‌کند.
function retainedMainSpecifications(
  specifications: ProductSpecifications,
  keys: readonly string[],
): ProductSpecifications {
  const available = new Map(
    Object.entries(specifications).map(([key, value]) => [
      key.toUpperCase().toLowerCase(),
      { key, value },
    ]),
  );
  const mainSpecs: Record<string, string> = {};
  for (const key of keys) {
    const specification = available.get(key.toUpperCase().toLowerCase());
    if (specification === undefined) {
      throw new ProductError('VALIDATION_FAILED', ['specifications']);
    }
    mainSpecs[specification.key] = specification.value;
  }
  return mainSpecs;
}

function finalPriceRial(originalPriceRial: bigint, discountPercent: number): number {
  return safeRial((originalPriceRial * BigInt(100 - discountPercent)) / 100n);
}

function uniqueLabels(labels: ReadonlyArray<string | null>): string[] {
  return [...new Set(labels.filter((label): label is string => label !== null))];
}
