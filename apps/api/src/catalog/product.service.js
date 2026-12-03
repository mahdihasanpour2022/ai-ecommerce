var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { productSpecificationsToDto, resolveMainSpecifications, } from './product.dto.js';
import { ProductError, mapProductPersistenceError, } from './product.errors.js';
import { mainSpecificationsFromKeys, persistedSpecifications } from './product-specification.js';
let ProductService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        imageStorage;
        constructor(repository, imageStorage) {
            this.repository = repository;
            this.imageStorage = imageStorage;
        }
        async list(query) {
            const result = await this.repository.list(query);
            if (!result.categoryExists)
                throw new ProductError('CATEGORY_NOT_FOUND');
            return {
                items: result.rows.map(toProductSummaryDto),
                page: query.page,
                pageSize: query.pageSize,
                totalItems: result.totalItems,
                totalPages: Math.ceil(result.totalItems / query.pageSize),
            };
        }
        async detail(id) {
            const product = await this.repository.detail(id);
            if (product === null)
                throw new ProductError('PRODUCT_NOT_FOUND');
            return toProductDetailDto(product);
        }
        async create(input) {
            const variants = input.variants.map((variant) => ({
                ...variant,
                sku: generateVariantSku(),
            }));
            assertVariantSet(variants);
            return this.runMutation('create-product', () => this.repository.transaction(async (transaction) => {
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
            }));
        }
        async update(id, input) {
            return this.runMutation('update-product', () => this.repository.transaction(async (transaction) => {
                if (!(await this.repository.lockProduct(transaction, id))) {
                    throw new ProductError('PRODUCT_NOT_FOUND');
                }
                const existing = await this.requiredAggregate(transaction, id);
                assertProductMutationAllowed(existing, input);
                const specificationUpdate = productSpecificationUpdate(existing, input);
                if (input.categoryId !== undefined &&
                    !(await this.repository.categoryExists(transaction, input.categoryId))) {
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
                if (updated.status === 'ACTIVE')
                    assertActiveProductComplete(updated);
                return toProductDetailDto(updated);
            }));
        }
        async delete(id) {
            await this.retryImageCleanup();
            const cleanups = await this.runMutation('delete-product', () => this.repository.transaction(async (transaction) => {
                if (!(await this.repository.lockProduct(transaction, id))) {
                    throw new ProductError('PRODUCT_NOT_FOUND');
                }
                const images = await transaction.productImage.findMany({
                    where: { productId: id },
                    select: { id: true, storageKey: true },
                    orderBy: { position: 'asc' },
                });
                const cleanups = [];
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
            }));
            for (const cleanup of cleanups)
                await this.finishImageCleanup(cleanup);
        }
        async createVariant(productId, input) {
            const variant = { ...input, sku: generateVariantSku() };
            return this.runMutation('create-variant', () => this.repository.transaction(async (transaction) => {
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
                if (updated.status === 'ACTIVE')
                    assertActiveProductComplete(updated);
                return requiredVariant(updated, undefined, variant.sku);
            }));
        }
        async updateVariant(variantId, input) {
            return this.runMutation('update-variant', () => this.repository.transaction(async (transaction) => {
                const candidate = await transaction.productVariant.findUnique({
                    where: { id: variantId },
                    select: { productId: true },
                });
                if (candidate === null)
                    throw new ProductError('PRODUCT_VARIANT_NOT_FOUND');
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
            }));
        }
        async deleteVariant(variantId) {
            await this.retryImageCleanup();
            const cleanup = await this.runMutation('delete-variant', () => this.repository.transaction(async (transaction) => {
                const candidate = await transaction.productVariant.findUnique({
                    where: { id: variantId },
                    select: {
                        productId: true,
                        isActive: true,
                        image: { select: { id: true, storageKey: true, position: true } },
                    },
                });
                if (candidate === null)
                    throw new ProductError('PRODUCT_VARIANT_NOT_FOUND');
                if (!(await this.repository.lockProduct(transaction, candidate.productId))) {
                    throw new ProductError('PRODUCT_NOT_FOUND');
                }
                const existing = await this.requiredAggregate(transaction, candidate.productId);
                if (existing.status === 'ARCHIVED') {
                    throw new ProductError('PRODUCT_LIFECYCLE_CONFLICT');
                }
                if (existing.variants.length <= 1)
                    throw new ProductError('PRODUCT_VARIANT_REQUIRED');
                if (existing.status === 'ACTIVE' &&
                    candidate.isActive &&
                    existing.variants.filter((variant) => variant.isActive).length <= 1) {
                    throw new ProductError('PRODUCT_VARIANT_REQUIRED');
                }
                // تصویر و موجودی وابسته پیش از حذف واریانت پاک و ترتیب تصاویر فشرده می‌شود.
                let pendingCleanup;
                if (candidate.image !== null) {
                    const row = await transaction.productImageCleanup.create({
                        data: { storageKey: candidate.image.storageKey },
                        select: { id: true },
                    });
                    pendingCleanup = { id: row.id, storageKey: candidate.image.storageKey };
                    await transaction.$executeRawUnsafe('SET CONSTRAINTS product_images_product_id_position_key DEFERRED');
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
                if (updated.status === 'ACTIVE')
                    assertActiveProductComplete(updated);
                return pendingCleanup;
            }));
            if (cleanup !== undefined)
                await this.finishImageCleanup(cleanup);
        }
        async insertVariant(transaction, productId, input) {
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
        async requiredAggregate(transaction, productId) {
            const product = await this.repository.aggregate(transaction, productId);
            if (product === null)
                throw new ProductError('PRODUCT_NOT_FOUND');
            return product;
        }
        async runMutation(operation, work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof ProductError)
                    throw error;
                const mapped = mapProductPersistenceError(error, operation);
                if (mapped !== undefined)
                    throw mapped;
                throw error;
            }
        }
        async finishImageCleanup(cleanup) {
            try {
                await this.imageStorage.discard(cleanup.storageKey);
                await this.repository.deleteImageCleanup(cleanup.id);
            }
            catch {
                await this.repository.markImageCleanupFailure(cleanup.id).catch(() => undefined);
            }
        }
        async retryImageCleanup() {
            for (const cleanup of await this.repository.pendingImageCleanups()) {
                await this.finishImageCleanup(cleanup);
            }
        }
    };
    return ProductService = _classThis;
})();
export { ProductService };
export function generateVariantSku() {
    return `SKU-${randomUUID().replaceAll('-', '').toUpperCase()}`;
}
function assertProductMutationAllowed(product, input) {
    if (product.status !== 'ARCHIVED')
        return;
    if (input.status !== 'DRAFT' ||
        input.name !== undefined ||
        input.description !== undefined ||
        input.tag !== undefined ||
        input.originalPriceRial !== undefined ||
        input.discountPercent !== undefined ||
        input.categoryId !== undefined ||
        input.specifications !== undefined ||
        input.mainSpecs !== undefined) {
        throw new ProductError('PRODUCT_LIFECYCLE_CONFLICT');
    }
}
function assertVariantSet(variants) {
    const skus = new Set();
    const combinations = new Set();
    for (const variant of variants) {
        if (skus.has(variant.sku))
            throw new ProductError('SKU_CONFLICT');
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
function assertVariantMode(product) {
    assertActiveVariantMode(product.variants.filter((variant) => variant.isActive));
}
function assertActiveVariantMode(variants) {
    if (variants.some((variant) => variant.size === null || variant.color === null)) {
        throw new ProductError('VARIANT_MODE_CONFLICT');
    }
}
function assertActiveProductComplete(product) {
    const active = product.variants.filter((variant) => variant.isActive);
    if (product.description === null ||
        active.length === 0 ||
        active.some((variant) => variant.inventory === null || variant.image === null)) {
        throw new ProductError('PRODUCT_ACTIVATION_INCOMPLETE');
    }
    assertActiveVariantMode(active);
}
function safeRial(value) {
    const numberValue = Number(value);
    if (!Number.isSafeInteger(numberValue))
        throw new Error('Persisted rial value is not JSON-safe.');
    return numberValue;
}
function safeTotal(values) {
    const total = values.reduce((sum, value) => sum + BigInt(value), 0n);
    const numberValue = Number(total);
    if (!Number.isSafeInteger(numberValue)) {
        throw new Error('Persisted Inventory aggregate is not JSON-safe.');
    }
    return numberValue;
}
function toImageDto(image) {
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
function toVariantDto(variant) {
    if (variant.inventory === null)
        throw new Error('Persisted Variant Inventory is missing.');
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
function requiredVariant(product, id, sku) {
    const variant = product.variants.find((candidate) => (id !== undefined && candidate.id === id) || (sku !== undefined && candidate.sku === sku));
    if (variant === undefined)
        throw new Error('Persisted Variant is unavailable after mutation.');
    return toVariantDto(variant);
}
function toProductDetailDto(product) {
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
        mainSpecs: productSpecificationsToDto(mainSpecificationsFromKeys(specifications, product.mainSpecKeys)),
        variants: product.variants.map(toVariantDto),
        images: product.images.map(toImageDto),
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
    };
}
function toProductSummaryDto(product) {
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
        mainImage: product.variants[0]?.image === null || product.variants[0]?.image === undefined
            ? null
            : toImageDto(product.variants[0].image),
        originalPriceRial: safeRial(product.originalPriceRial),
        finalPriceRial: finalPriceRial(product.originalPriceRial, product.discountPercent),
        discountPercent: product.discountPercent,
        currency: 'IRR',
        totalOnHandQuantity: safeTotal(product.variants.map((variant) => {
            if (variant.inventory === null)
                throw new Error('Persisted Variant Inventory is missing.');
            return variant.inventory.onHandQuantity;
        })),
        rate: product.rate,
        mainSpecs: productSpecificationsToDto(product.mainSpecs),
        specificationCount: product.specificationCount,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
    };
}
// replacement هر مجموعه را اعمال و از حذف ضمنی کلید اصلی در PATCH جلوگیری می‌کند.
function productSpecificationUpdate(product, input) {
    if (input.specifications === undefined && input.mainSpecs === undefined)
        return {};
    const currentSpecifications = persistedSpecifications(product.specifications);
    const specifications = input.specifications ?? currentSpecifications;
    const mainSpecs = input.mainSpecs === undefined
        ? retainedMainSpecifications(specifications, product.mainSpecKeys)
        : resolveMainSpecifications(specifications, input.mainSpecs);
    return {
        ...(input.specifications === undefined ? {} : { specifications }),
        mainSpecKeys: Object.keys(mainSpecs),
    };
}
// انتخاب‌های اصلی فعلی را نگه می‌دارد و حذف کلیدشان از specifications را با خطای امن رد می‌کند.
function retainedMainSpecifications(specifications, keys) {
    const available = new Map(Object.entries(specifications).map(([key, value]) => [
        key.toUpperCase().toLowerCase(),
        { key, value },
    ]));
    const mainSpecs = {};
    for (const key of keys) {
        const specification = available.get(key.toUpperCase().toLowerCase());
        if (specification === undefined) {
            throw new ProductError('VALIDATION_FAILED', ['specifications']);
        }
        mainSpecs[specification.key] = specification.value;
    }
    return mainSpecs;
}
function finalPriceRial(originalPriceRial, discountPercent) {
    return safeRial((originalPriceRial * BigInt(100 - discountPercent)) / 100n);
}
function uniqueLabels(labels) {
    return [...new Set(labels.filter((label) => label !== null))];
}
