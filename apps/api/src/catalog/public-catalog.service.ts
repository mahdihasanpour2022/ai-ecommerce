import { Injectable } from '@nestjs/common';

import { ReviewQueryService } from '../review/review-query.service.js';
import { productSpecificationsToDto } from './product.dto.js';
import { ProductError } from './product.errors.js';
import type {
  PublicCategoryDto,
  PublicCategoryPageDto,
  PublicProductDetailDto,
  PublicProductImageDto,
  PublicProductListQuery,
  PublicProductListResponseDto,
  PublicProductPriceRangeDto,
  PublicProductSummaryDto,
  PublicProductVariantDto,
} from './public-catalog.dto.js';
import type {
  PublicCategoryRecord,
  PublicProductDetailRecord,
  PublicProductSummaryRecord,
} from './public-catalog.repository.js';
import { PublicCatalogRepository } from './public-catalog.repository.js';
import { mainSpecificationsFromKeys, persistedSpecifications } from './product-specification.js';
import type { PublicProductColorOption, PublicProductSizeOption } from './product-option.dto.js';
import { ProductOptionService } from './product-option.service.js';

@Injectable()
export class PublicCatalogService {
  constructor(
    private readonly repository: PublicCatalogRepository,
    private readonly options: ProductOptionService,
    private readonly reviews: ReviewQueryService,
  ) {}

  colors(): Promise<readonly PublicProductColorOption[]> {
    return this.options.colors();
  }

  sizes(): Promise<readonly PublicProductSizeOption[]> {
    return this.options.sizes();
  }

  async priceRange(): Promise<PublicProductPriceRangeDto> {
    const range = await this.repository.priceRange();
    return {
      minimumPriceRial: range.minimumPriceRial === null ? 0 : safeRial(range.minimumPriceRial),
      maximumPriceRial: range.maximumPriceRial === null ? 0 : safeRial(range.maximumPriceRial),
    };
  }

  async categories(): Promise<PublicCategoryDto[]> {
    return publicCategoryTree(await this.repository.categories());
  }

  async categoryPage({ page, pageSize }: Pick<PublicCategoryPageDto, 'page' | 'pageSize'>) {
    const categories = await this.categories();
    const start = (page - 1) * pageSize;
    return {
      items: categories.slice(start, start + pageSize),
      page,
      pageSize,
      totalItems: categories.length,
      totalPages: Math.ceil(categories.length / pageSize),
    };
  }

  async products(query: PublicProductListQuery): Promise<PublicProductListResponseDto> {
    if (query.name === '') {
      return {
        items: [],
        page: query.page,
        pageSize: query.pageSize,
        totalItems: 0,
        totalPages: 0,
      };
    }
    const result = await this.repository.products(query);
    if (!result.categoryExists) throw new ProductError('CATEGORY_NOT_FOUND');
    return {
      items: result.rows.map(publicListSummary),
      page: query.page,
      pageSize: query.pageSize,
      totalItems: result.totalItems,
      totalPages: Math.ceil(result.totalItems / query.pageSize),
    };
  }

  // جزئیات عمومی محصول را فقط در صورت وجود هویت معتبر با وضعیت علاقه‌مندی همان مشتری ترکیب می‌کند.
  async product(id: string, customerId: string | null = null): Promise<PublicProductDetailDto> {
    const product = await this.repository.product(id);
    if (product === null) throw new ProductError('PRODUCT_NOT_FOUND');
    const [categoryPath, colors, isFavorite, reviews] = await Promise.all([
      this.repository.categoryPath(product.categoryId),
      this.options.colors(),
      customerId === null ? false : this.repository.isFavorite(customerId, id),
      this.reviews.initialProductPage(id),
    ]);
    if (categoryPath.length === 0) throw new Error('Persisted Product Category is missing.');
    const colorOptions = new Map(colors.map((color) => [color['english-color-name'], color]));
    const specifications = persistedSpecifications(product.specifications);
    return {
      ...publicDetailSummary(product),
      isFavorite,
      description: product.description ?? failPersistedProduct(),
      specifications: productSpecificationsToDto(specifications),
      mainSpecs: productSpecificationsToDto(
        mainSpecificationsFromKeys(specifications, product.mainSpecKeys),
      ),
      reviews,
      categoryPath,
      variants: product.variants.map((variant, index) =>
        publicVariant(variant, colorOptions, index === 0 ? product.images[0] : undefined),
      ),
    };
  }
}

export function publicCategoryTree(rows: readonly PublicCategoryRecord[]): PublicCategoryDto[] {
  const nodes = new Map<string, PublicCategoryDto>(
    rows.map((row) => [
      row.id,
      {
        id: row.id,
        name: row.name,
        src: row.image === null ? null : `/api/v1/catalog/category-images/${row.image.id}/content`,
        children: [],
      },
    ]),
  );
  const roots: PublicCategoryDto[] = [];
  for (const row of rows) {
    const node = nodes.get(row.id);
    if (node === undefined) continue;
    if (row.parentId === null) roots.push(node);
    else {
      const parent = nodes.get(row.parentId);
      if (parent === undefined) throw new Error('Persisted Category parent is missing.');
      parent.children.push(node);
    }
  }
  return roots;
}

function publicListSummary(product: PublicProductSummaryRecord): PublicProductSummaryDto {
  return publicSummaryFields(product, safeQuantity(product.quantity), product.isAvailable);
}

function publicDetailSummary(product: PublicProductDetailRecord): PublicProductSummaryDto {
  if (product.variants.length === 0) failPersistedProduct();
  return publicSummaryFields(
    product,
    safeQuantity(
      product.variants.reduce((total, { inventory }) => {
        if (inventory === null) failPersistedProduct();
        return total + BigInt(inventory.onHandQuantity);
      }, 0n),
    ),
    product.variants.some(({ inventory }) => {
      if (inventory === null) failPersistedProduct();
      return inventory.onHandQuantity > 0;
    }),
  );
}

function publicSummaryFields(
  product: Pick<
    PublicProductSummaryRecord,
    | 'category'
    | 'description'
    | 'discountPercent'
    | 'id'
    | 'images'
    | 'name'
    | 'originalPriceRial'
    | 'rate'
    | 'variants'
  >,
  quantity: number,
  isAvailable: boolean,
): PublicProductSummaryDto {
  // تصویر واریانت اول اولویت دارد و تصویر قدیمی محصول فقط برای داده‌های قبل از migration استفاده می‌شود.
  const mainImage = product.variants[0]?.image ?? product.images[0];
  if (mainImage === null || mainImage === undefined || product.description === null) {
    failPersistedProduct();
  }
  const originalPriceRial = safeRial(product.originalPriceRial);
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    category: product.category,
    image: publicImage(mainImage).url,
    alt: product.name,
    original_price: originalPriceRial,
    final_price: finalPriceRial(product.originalPriceRial, product.discountPercent),
    discount: product.discountPercent,
    currency: 'IRR',
    quantity,
    isAvailable,
    rate: product.rate,
  };
}

function publicVariant(
  variant: PublicProductDetailRecord['variants'][number],
  colorOptions: ReadonlyMap<string, PublicProductColorOption>,
  legacyImage: PublicProductDetailRecord['images'][number] | undefined,
): PublicProductVariantDto {
  if (variant.inventory === null) failPersistedProduct();
  const colorOption =
    variant.color === null ? undefined : colorOptions.get(variant.color.toLowerCase());
  return {
    id: variant.id,
    size: variant.size,
    color:
      variant.color === null
        ? null
        : {
            persianColorName: colorOption?.['persian-color-name'] ?? null,
            englishColorName: colorOption?.['english-color-name'] ?? variant.color,
          },
    quantity: safeQuantity(BigInt(variant.inventory.onHandQuantity)),
    isAvailable: variant.inventory.onHandQuantity > 0,
    image:
      variant.image === null && legacyImage === undefined
        ? null
        : publicImage(variant.image ?? legacyImage ?? failPersistedProduct()),
  };
}

function publicImage(
  image: NonNullable<PublicProductDetailRecord['variants'][number]['image']>,
): PublicProductImageDto {
  return {
    id: image.id,
    url: `/api/v1/catalog/product-images/${image.id}/content`,
    width: image.width,
    height: image.height,
    mediaType: image.mediaType,
  };
}

function safeRial(value: bigint): number {
  const result = Number(value);
  if (!Number.isSafeInteger(result)) failPersistedProduct();
  return result;
}

function safeQuantity(value: bigint): number {
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < 0) failPersistedProduct();
  return result;
}

function finalPriceRial(originalPriceRial: bigint, discountPercent: number): number {
  return safeRial((originalPriceRial * BigInt(100 - discountPercent)) / 100n);
}

function failPersistedProduct(): never {
  throw new Error('Persisted Active Product is incomplete.');
}
