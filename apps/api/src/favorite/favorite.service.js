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
import { FavoriteError } from './favorite.errors.js';
let FavoriteService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var FavoriteService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            FavoriteService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        constructor(repository) {
            this.repository = repository;
        }
        // صفحه repository را بدون افشای رکوردهای غیر Active به قرارداد عمومی محصول تبدیل می‌کند.
        async list(customerId, query) {
            const result = await this.repository.list(customerId, query);
            return {
                items: result.rows.map(favoriteSummary),
                page: query.page,
                pageSize: query.pageSize,
                totalItems: result.totalItems,
                totalPages: Math.ceil(result.totalItems / query.pageSize),
            };
        }
        // فقط محصول Active را با اتکا به قید یکتا به‌شکل هم‌زمان امن و idempotent اضافه می‌کند.
        async add(customerId, productId) {
            if (!(await this.repository.productIsActive(productId))) {
                throw new FavoriteError('PRODUCT_NOT_FOUND');
            }
            await this.repository.add(customerId, productId);
            return { productId, isFavorite: true };
        }
        // حذف فقط در محدوده مشتری جاری انجام می‌شود و نبود رکورد نتیجه موفق پایدار دارد.
        async remove(customerId, productId) {
            await this.repository.remove(customerId, productId);
            return { productId, isFavorite: false };
        }
    };
    return FavoriteService = _classThis;
})();
export { FavoriteService };
// رکورد داخلی Favorite را با همان قرارداد summary عمومی و کنترل overflow به DTO تبدیل می‌کند.
function favoriteSummary(product) {
    const image = product.variants[0]?.image ?? product.images[0];
    if (image === null || image === undefined || product.description === null) {
        throw new Error('Persisted Active Product is incomplete.');
    }
    const originalPrice = safeNumber(product.originalPriceRial);
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.category,
        image: `/api/v1/catalog/product-images/${image.id}/content`,
        alt: product.name,
        original_price: originalPrice,
        final_price: safeNumber((product.originalPriceRial * BigInt(100 - product.discountPercent)) / 100n),
        discount: product.discountPercent,
        currency: 'IRR',
        quantity: safeNumber(product.quantity),
        isAvailable: product.isAvailable,
        rate: product.rate,
    };
}
// تبدیل bigint فقط در محدوده امن JSON مجاز است تا پاسخ عددی بی‌صدا خراب نشود.
function safeNumber(value) {
    const result = Number(value);
    if (!Number.isSafeInteger(result) || result < 0) {
        throw new Error('Persisted Product numeric value is invalid.');
    }
    return result;
}
