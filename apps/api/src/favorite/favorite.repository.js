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
import { productRatingAggregates, } from '../rating/rating.aggregate.js';
const FAVORITE_VARIANT_ORDER_BY = [
    { createdAt: 'asc' },
    { id: 'asc' },
];
const FAVORITE_PRODUCT_SELECT = {
    id: true,
    name: true,
    description: true,
    originalPriceRial: true,
    discountPercent: true,
    category: { select: { id: true, name: true } },
    variants: {
        where: { isActive: true },
        select: {
            image: { select: { id: true } },
        },
        orderBy: FAVORITE_VARIANT_ORDER_BY,
        take: 1,
    },
    images: {
        select: { id: true },
        orderBy: { position: 'asc' },
        take: 1,
    },
};
let FavoriteRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var FavoriteRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            FavoriteRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        // صفحه قطعی مشتری را همراه aggregate موجودی همه محصولات در تعداد query ثابت می‌سازد.
        async list(customerId, query) {
            const where = { customerId, product: { status: 'ACTIVE' } };
            const [totalItems, favorites] = await Promise.all([
                this.prisma.customerFavoriteItem.count({ where }),
                this.prisma.customerFavoriteItem.findMany({
                    where,
                    skip: (query.page - 1) * query.pageSize,
                    take: query.pageSize,
                    orderBy: [{ createdAt: 'desc' }, { productId: 'desc' }],
                    select: { product: { select: FAVORITE_PRODUCT_SELECT } },
                }),
            ]);
            const productIds = favorites.map(({ product }) => product.id);
            const [aggregates, ratingAggregates] = await Promise.all([
                this.productAggregates(productIds),
                productRatingAggregates(this.prisma, productIds),
            ]);
            return {
                totalItems,
                rows: favorites.map(({ product }) => {
                    const aggregate = aggregates.get(product.id);
                    if (aggregate === undefined)
                        throw new Error('Persisted Active Product has no active Variant.');
                    return {
                        ...product,
                        ...aggregate,
                        rate: ratingAggregates.get(product.id) ?? { rateScore: 0, rateCount: 0 },
                    };
                }),
            };
        }
        // وضعیت محصول را بدون بازگرداندن داده‌ای از محصولات ناموجود یا غیر Active بررسی می‌کند.
        productIsActive(productId) {
            return this.prisma.product
                .count({ where: { id: productId, status: 'ACTIVE' } })
                .then((count) => count === 1);
        }
        // unique مرکب را مرجع idempotency می‌گیرد تا درخواست‌های هم‌زمان رکورد تکراری نسازند.
        async add(customerId, productId) {
            await this.prisma.customerFavoriteItem.createMany({
                data: { customerId, productId },
                skipDuplicates: true,
            });
        }
        // حذف را به کلید مرکب مشتری جاری محدود می‌کند و نبود رکورد را موفق می‌داند.
        async remove(customerId, productId) {
            await this.prisma.customerFavoriteItem.deleteMany({ where: { customerId, productId } });
        }
        // موجودی محصولات همان صفحه را یک‌جا محاسبه می‌کند تا N+1 ایجاد نشود.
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
    return FavoriteRepository = _classThis;
})();
export { FavoriteRepository };
