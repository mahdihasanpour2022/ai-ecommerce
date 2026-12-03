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
import { Prisma } from '../generated/prisma/client.js';
import { productRatingAggregate, productRatingAggregates, } from '../rating/rating.aggregate.js';
const VARIANT_ORDER_BY = [
    { createdAt: 'asc' },
    { id: 'asc' },
];
const PUBLIC_CATEGORY_SELECT = {
    id: true,
    name: true,
    parentId: true,
    image: { select: { id: true } },
};
const PUBLIC_IMAGE_SELECT = {
    id: true,
    mediaType: true,
    width: true,
    height: true,
};
const PUBLIC_VARIANT_SELECT = {
    id: true,
    size: true,
    color: true,
    inventory: { select: { onHandQuantity: true } },
    image: { select: PUBLIC_IMAGE_SELECT },
};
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
        orderBy: { position: 'asc' },
        take: 1,
    },
};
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
};
let PublicCatalogRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var PublicCatalogRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            PublicCatalogRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        categories() {
            return this.prisma.category.findMany({
                select: PUBLIC_CATEGORY_SELECT,
                orderBy: [{ nameKey: 'asc' }, { id: 'asc' }],
            });
        }
        async priceRange() {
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
        async products(query) {
            const hasVariantFilter = query.colorKey !== undefined || query.sizeKey !== undefined;
            const where = {
                status: 'ACTIVE',
                ...(query.name === undefined
                    ? {}
                    : { name: { contains: query.name, mode: 'insensitive' } }),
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
            const categoryCount = query.categories === undefined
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
        async product(id) {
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
        async isFavorite(customerId, productId) {
            const favorite = await this.prisma.customerFavoriteItem.findUnique({
                where: { customerId_productId: { customerId, productId } },
                select: { customerId: true },
            });
            return favorite !== null;
        }
        categoryPath(categoryId) {
            return this.prisma.$queryRaw `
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
        async productAggregates(productIds) {
            if (productIds.length === 0)
                return new Map();
            const rows = await this.prisma.$queryRaw `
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
    };
    return PublicCatalogRepository = _classThis;
})();
export { PublicCatalogRepository };
