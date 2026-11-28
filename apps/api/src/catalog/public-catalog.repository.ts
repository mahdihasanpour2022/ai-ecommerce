import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  productRatingAggregate,
  productRatingAggregates,
  type ProductRateRecord,
} from '../rating/rating.aggregate.js';
import type { PublicProductListQuery } from './public-catalog.dto.js';

const VARIANT_ORDER_BY: Prisma.ProductVariantOrderByWithRelationInput[] = [
  { createdAt: 'asc' },
  { id: 'asc' },
];
const PUBLIC_CATEGORY_SELECT = {
  id: true,
  name: true,
  parentId: true,
  image: { select: { id: true } },
} as const;
const PUBLIC_IMAGE_SELECT = {
  id: true,
  mediaType: true,
  width: true,
  height: true,
} as const;
const PUBLIC_VARIANT_SELECT = {
  id: true,
  size: true,
  color: true,
  inventory: { select: { onHandQuantity: true } },
  image: { select: PUBLIC_IMAGE_SELECT },
} as const;
const PUBLIC_LIST_SELECT = {
  id: true,
  name: true,
  description: true,
  originalPriceRial: true,
  discountPercent: true,
  category: { select: { id: true, name: true } },
  variants: {
    where: { isActive: true },
    select: { image: { select: PUBLIC_IMAGE_SELECT } },
    orderBy: VARIANT_ORDER_BY,
    take: 1,
  },
  images: {
    select: PUBLIC_IMAGE_SELECT,
    orderBy: { position: 'asc' as const },
    take: 1,
  },
} as const;
const PUBLIC_DETAIL_SELECT = {
  ...PUBLIC_LIST_SELECT,
  categoryId: true,
  specifications: true,
  mainSpecKeys: true,
  variants: {
    where: { isActive: true },
    select: PUBLIC_VARIANT_SELECT,
    orderBy: VARIANT_ORDER_BY,
  },
} as const;

export type PublicCategoryRecord = Prisma.CategoryGetPayload<{
  select: typeof PUBLIC_CATEGORY_SELECT;
}>;
type PublicProductListBase = Prisma.ProductGetPayload<{ select: typeof PUBLIC_LIST_SELECT }>;
export type PublicProductSummaryRecord = PublicProductListBase & {
  readonly quantity: bigint;
  readonly isAvailable: boolean;
  readonly rate: ProductRateRecord;
};
type PublicProductDetailBase = Prisma.ProductGetPayload<{
  select: typeof PUBLIC_DETAIL_SELECT;
}>;
export type PublicProductDetailRecord = PublicProductDetailBase & {
  readonly rate: ProductRateRecord;
};

@Injectable()
export class PublicCatalogRepository {
  constructor(private readonly prisma: PrismaService) {}

  categories(): Promise<PublicCategoryRecord[]> {
    return this.prisma.category.findMany({
      select: PUBLIC_CATEGORY_SELECT,
      orderBy: [{ nameKey: 'asc' }, { id: 'asc' }],
    });
  }

  async priceRange(): Promise<{
    readonly minimumPriceRial: bigint | null;
    readonly maximumPriceRial: bigint | null;
  }> {
    const result = await this.prisma.product.aggregate({
      where: { status: 'ACTIVE' },
      _min: { originalPriceRial: true },
      _max: { originalPriceRial: true },
    });
    return {
      minimumPriceRial: result._min.originalPriceRial,
      maximumPriceRial: result._max.originalPriceRial,
    };
  }

  async products(query: PublicProductListQuery): Promise<{
    readonly categoryExists: boolean;
    readonly rows: PublicProductSummaryRecord[];
    readonly totalItems: number;
  }> {
    const hasVariantFilter = query.colorKey !== undefined || query.sizeKey !== undefined;
    const where: Prisma.ProductWhereInput = {
      status: 'ACTIVE',
      ...(query.name === undefined
        ? {}
        : { name: { contains: query.name, mode: 'insensitive' as const } }),
      ...(query.categories === undefined ? {} : { categoryId: { in: [...query.categories] } }),
      ...(query.tags === undefined ? {} : { tag: { in: [...query.tags] } }),
      ...(query.minimumPriceRial === undefined && query.maximumPriceRial === undefined
        ? {}
        : {
            originalPriceRial: {
              ...(query.minimumPriceRial === undefined ? {} : { gte: query.minimumPriceRial }),
              ...(query.maximumPriceRial === undefined ? {} : { lte: query.maximumPriceRial }),
            },
          }),
      ...(hasVariantFilter
        ? {
            variants: {
              some: {
                isActive: true,
                ...(query.colorKey === undefined ? {} : { colorKey: query.colorKey }),
                ...(query.sizeKey === undefined ? {} : { sizeKey: query.sizeKey }),
              },
            },
          }
        : {}),
    };
    const categoryCount =
      query.categories === undefined
        ? 1
        : await this.prisma.category.count({ where: { id: { in: [...query.categories] } } });
    const [totalItems, baseRows] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        select: PUBLIC_LIST_SELECT,
      }),
    ]);
    const productIds = baseRows.map(({ id }) => id);
    const [aggregates, ratingAggregates] = await Promise.all([
      this.productAggregates(productIds),
      productRatingAggregates(this.prisma, productIds),
    ]);
    const rows = baseRows.map((row) => {
      const aggregate = aggregates.get(row.id);
      if (aggregate === undefined)
        throw new Error('Persisted Active Product has no active Variant.');
      return {
        ...row,
        ...aggregate,
        rate: ratingAggregates.get(row.id) ?? { rateScore: 0, rateCount: 0 },
      };
    });
    return {
      categoryExists: query.categories === undefined || categoryCount === query.categories.length,
      rows,
      totalItems,
    };
  }

  async product(id: string): Promise<PublicProductDetailRecord | null> {
    const [product, rate] = await Promise.all([
      this.prisma.product.findFirst({
        where: { id, status: 'ACTIVE' },
        select: PUBLIC_DETAIL_SELECT,
      }),
      productRatingAggregate(this.prisma, id),
    ]);
    return product === null ? null : { ...product, rate };
  }

  // علاقه‌مندی همان مشتری و محصول را با کلید مرکب و بدون بارگذاری داده اضافی بررسی می‌کند.
  async isFavorite(customerId: string, productId: string): Promise<boolean> {
    const favorite = await this.prisma.customerFavoriteItem.findUnique({
      where: { customerId_productId: { customerId, productId } },
      select: { customerId: true },
    });
    return favorite !== null;
  }

  categoryPath(categoryId: string): Promise<Array<{ readonly id: string; readonly name: string }>> {
    return this.prisma.$queryRaw`
      WITH RECURSIVE category_path AS (
        SELECT id, name, parent_id, 1 AS depth
        FROM categories
        WHERE id = ${categoryId}::uuid
        UNION ALL
        SELECT parent.id, parent.name, parent.parent_id, child.depth + 1
        FROM categories parent
        INNER JOIN category_path child ON parent.id = child.parent_id
        WHERE child.depth < 6
      )
      SELECT id::text AS id, name
      FROM category_path
      ORDER BY depth DESC
    `;
  }

  private async productAggregates(productIds: readonly string[]): Promise<
    Map<
      string,
      {
        readonly quantity: bigint;
        readonly isAvailable: boolean;
      }
    >
  > {
    if (productIds.length === 0) return new Map();
    const rows = await this.prisma.$queryRaw<
      Array<{
        readonly productId: string;
        readonly quantity: bigint;
        readonly isAvailable: boolean;
      }>
    >`
      SELECT
        variant.product_id::text AS "productId",
        SUM(inventory.on_hand_quantity) AS "quantity",
        BOOL_OR(inventory.on_hand_quantity > 0) AS "isAvailable"
      FROM product_variants variant
      INNER JOIN inventories inventory ON inventory.variant_id = variant.id
      WHERE variant.is_active = true
        AND variant.product_id = ANY(ARRAY[${Prisma.join(productIds)}]::uuid[])
      GROUP BY variant.product_id
    `;
    return new Map(rows.map(({ productId, ...aggregate }) => [productId, aggregate]));
  }

}
