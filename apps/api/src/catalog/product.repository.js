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
const CATEGORY_SELECT = { id: true, name: true };
const INVENTORY_SELECT = { onHandQuantity: true, version: true };
const IMAGE_SELECT = {
    id: true,
    variantId: true,
    mediaType: true,
    byteSize: true,
    width: true,
    height: true,
    position: true,
    createdAt: true,
    updatedAt: true,
};
const VARIANT_SCALAR_SELECT = {
    id: true,
    productId: true,
    sku: true,
    size: true,
    sizeKey: true,
    color: true,
    colorKey: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
};
const VARIANT_SELECT = {
    ...VARIANT_SCALAR_SELECT,
    inventory: { select: INVENTORY_SELECT },
    image: { select: IMAGE_SELECT },
};
const PRODUCT_BASE_SELECT = {
    id: true,
    name: true,
    description: true,
    tag: true,
    originalPriceRial: true,
    discountPercent: true,
    categoryId: true,
    status: true,
    imageVersion: true,
    specifications: true,
    mainSpecKeys: true,
    createdAt: true,
    updatedAt: true,
};
export const PRODUCT_DETAIL_SELECT = {
    id: true,
    name: true,
    description: true,
    tag: true,
    originalPriceRial: true,
    discountPercent: true,
    categoryId: true,
    category: { select: CATEGORY_SELECT },
    status: true,
    imageVersion: true,
    specifications: true,
    mainSpecKeys: true,
    variants: {
        select: VARIANT_SELECT,
        orderBy: VARIANT_ORDER_BY,
    },
    images: { select: IMAGE_SELECT, orderBy: { position: 'asc' } },
    createdAt: true,
    updatedAt: true,
};
const PRODUCT_SUMMARY_SELECT = {
    id: true,
    name: true,
    description: true,
    tag: true,
    originalPriceRial: true,
    discountPercent: true,
    category: { select: CATEGORY_SELECT },
    status: true,
    variants: {
        select: {
            id: true,
            size: true,
            color: true,
            isActive: true,
            inventory: { select: { onHandQuantity: true } },
            image: { select: IMAGE_SELECT },
        },
        orderBy: VARIANT_ORDER_BY,
    },
    createdAt: true,
    updatedAt: true,
};
let ProductRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        async list(query) {
            const variantFilter = {
                ...(query.sizeKey === undefined ? {} : { sizeKey: query.sizeKey }),
                ...(query.colorKey === undefined ? {} : { colorKey: query.colorKey }),
            };
            const hasVariantFilter = Object.keys(variantFilter).length > 0;
            const inStock = {
                inventory: { is: { onHandQuantity: { gt: 0 } } },
            };
            const where = {
                ...(query.name === undefined
                    ? {}
                    : { name: { contains: query.name, mode: 'insensitive' } }),
                ...(query.tags === undefined ? {} : { tag: { in: [...query.tags] } }),
                ...(query.categoryId === undefined ? {} : { categoryId: query.categoryId }),
                ...(query.status === undefined ? {} : { status: query.status }),
                ...(query.maximumDiscountPercent === undefined
                    ? {}
                    : { discountPercent: { lte: query.maximumDiscountPercent } }),
                ...(query.minimumPriceRial === undefined && query.maximumPriceRial === undefined
                    ? {}
                    : {
                        originalPriceRial: {
                            ...(query.minimumPriceRial === undefined ? {} : { gte: query.minimumPriceRial }),
                            ...(query.maximumPriceRial === undefined ? {} : { lte: query.maximumPriceRial }),
                        },
                    }),
                ...(query.createdFrom === undefined && query.createdToExclusive === undefined
                    ? {}
                    : {
                        createdAt: {
                            ...(query.createdFrom === undefined ? {} : { gte: query.createdFrom }),
                            ...(query.createdToExclusive === undefined ? {} : { lt: query.createdToExclusive }),
                        },
                    }),
                ...(hasVariantFilter ? { variants: { some: variantFilter } } : {}),
                ...(query.availability === 'IN_STOCK'
                    ? { AND: [{ variants: { some: inStock } }] }
                    : query.availability === 'OUT_OF_STOCK'
                        ? { AND: [{ variants: { none: inStock } }] }
                        : {}),
            };
            const categoryCount = query.categoryId === undefined
                ? 1
                : await this.prisma.category.count({ where: { id: query.categoryId } });
            const totalItems = await this.prisma.product.count({ where });
            const baseRows = await this.prisma.product.findMany({
                where,
                skip: (query.page - 1) * query.pageSize,
                take: query.pageSize,
                orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                select: PRODUCT_SUMMARY_SELECT,
            });
            const productIds = baseRows.map(({ id }) => id);
            const [specificationSummaries, ratingAggregates] = await Promise.all([
                this.summarySpecifications(productIds),
                productRatingAggregates(this.prisma, productIds),
            ]);
            const rows = baseRows.map((row) => {
                const summary = specificationSummaries.get(row.id);
                if (summary === undefined) {
                    throw new Error('Persisted Product specification summary is missing.');
                }
                return {
                    ...row,
                    ...summary,
                    rate: ratingAggregates.get(row.id) ?? { rateScore: 0, rateCount: 0 },
                };
            });
            return { categoryExists: categoryCount === 1, rows, totalItems };
        }
        async detail(id) {
            const [product, rate] = await Promise.all([
                this.prisma.product.findUnique({ where: { id }, select: PRODUCT_DETAIL_SELECT }),
                productRatingAggregate(this.prisma, id),
            ]);
            return product === null ? null : { ...product, rate };
        }
        transaction(work) {
            return this.prisma.$transaction(work, { maxWait: 5000, timeout: 10000 });
        }
        async categoryExists(transaction, categoryId) {
            const rows = await transaction.$queryRaw `
      SELECT id::text AS id
      FROM categories
      WHERE id = ${categoryId}::uuid
      FOR KEY SHARE
    `;
            return rows.length === 1;
        }
        async lockProduct(transaction, productId) {
            const rows = await transaction.$queryRaw `
      SELECT id::text AS id
      FROM products
      WHERE id = ${productId}::uuid
      FOR UPDATE
    `;
            return rows.length === 1;
        }
        aggregate(transaction, productId) {
            return this.loadAggregate(transaction, productId);
        }
        pendingImageCleanups() {
            return this.prisma.productImageCleanup.findMany({
                orderBy: VARIANT_ORDER_BY,
                take: 10,
                select: { id: true, storageKey: true },
            });
        }
        deleteImageCleanup(id) {
            return this.prisma.productImageCleanup.deleteMany({ where: { id } });
        }
        markImageCleanupFailure(id) {
            return this.prisma.productImageCleanup.updateMany({
                where: { id },
                data: {
                    attemptCount: { increment: 1 },
                    lastAttemptAt: new Date(),
                    lastFailureCode: 'STORAGE_UNAVAILABLE',
                },
            });
        }
        // فهرست Admin فقط سه مقدار منتخب و شمارش کل مشخصات را از JSONB استخراج می‌کند.
        async summarySpecifications(productIds) {
            if (productIds.length === 0)
                return new Map();
            const rows = await this.prisma.$queryRaw `
      SELECT
        product.id::text AS "id",
        selected.key AS "key",
        selected.value AS "value",
        jsonb_array_length(
          jsonb_path_query_array(product.specifications, '$.keyvalue()')
        )::integer AS "specificationCount"
      FROM products product
      LEFT JOIN LATERAL jsonb_each_text(product.specifications) AS selected(key, value)
        ON selected.key = ANY(product.main_spec_keys)
      WHERE product.id = ANY(ARRAY[${Prisma.join(productIds)}]::uuid[])
      ORDER BY product.id, array_position(product.main_spec_keys, selected.key)
    `;
            const summaries = new Map();
            for (const row of rows) {
                const summary = summaries.get(row.id) ?? {
                    mainSpecs: {},
                    specificationCount: row.specificationCount,
                };
                if ((row.key === null) !== (row.value === null)) {
                    throw new Error('Persisted main Product specification is malformed.');
                }
                if (row.key !== null && row.value !== null)
                    summary.mainSpecs[row.key] = row.value;
                summaries.set(row.id, summary);
            }
            return summaries;
        }
        async loadAggregate(transaction, productId) {
            const product = await transaction.product.findUnique({
                where: { id: productId },
                select: PRODUCT_BASE_SELECT,
            });
            if (product === null)
                return null;
            const category = await transaction.category.findUnique({
                where: { id: product.categoryId },
                select: CATEGORY_SELECT,
            });
            if (category === null)
                throw new Error('Persisted Product Category is missing.');
            const variantRows = await transaction.productVariant.findMany({
                where: { productId },
                select: VARIANT_SCALAR_SELECT,
                orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
            });
            const inventoryRows = await transaction.inventory.findMany({
                where: { variantId: { in: variantRows.map(({ id }) => id) } },
                select: { variantId: true, ...INVENTORY_SELECT },
            });
            const inventories = new Map(inventoryRows.map((inventory) => [
                inventory.variantId,
                { onHandQuantity: inventory.onHandQuantity, version: inventory.version },
            ]));
            const images = await transaction.productImage.findMany({
                where: { productId },
                select: IMAGE_SELECT,
                orderBy: { position: 'asc' },
            });
            const rate = await productRatingAggregate(transaction, productId);
            // تصویر متصل به هر واریانت در aggregate محصول قرار می‌گیرد.
            const imagesByVariant = new Map(images.flatMap((image) => image.variantId === null ? [] : [[image.variantId, image]]));
            return {
                ...product,
                category,
                variants: variantRows.map((variant) => ({
                    ...variant,
                    inventory: inventories.get(variant.id) ?? null,
                    image: imagesByVariant.get(variant.id) ?? null,
                })),
                images,
                rate,
            };
        }
    };
    return ProductRepository = _classThis;
})();
export { ProductRepository };
