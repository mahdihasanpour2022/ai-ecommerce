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
import { persistedSpecifications } from '../catalog/product-specification.js';
import { MAX_CART_ITEM_QUANTITY, } from './cart.dto.js';
const EMPTY_CART_UPDATED_AT = new Date(0).toISOString();
let CartService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var CartService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CartService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        constructor(repository) {
            this.repository = repository;
        }
        // نشانگر هدر را فقط از مجموع کمیت‌های ذخیره‌شده و بدون داده‌های کاتالوگ می‌سازد.
        async indicator(customerId) {
            const totalQuantity = await this.repository.totalQuantity(customerId);
            if (!Number.isSafeInteger(totalQuantity) || totalQuantity < 0) {
                throw new Error('Cart total quantity is invalid.');
            }
            return { totalQuantity };
        }
        // تمام خواندن‌ها و پاسخ‌های mutation را از یک projection مبتنی بر دادهٔ جاری کاتالوگ عبور می‌دهد.
        async project(customerId) {
            const cart = await this.repository.cartProjection(customerId);
            if (cart === null)
                return emptyCartResult();
            const items = cart.items.map(projectItem);
            const originalItemsTotal = items.reduce((total, item) => total + BigInt(item.originalLineTotal), 0n);
            const payableItemsTotal = items.reduce((total, item) => total + BigInt(item.payableLineTotal), 0n);
            const totalQuantity = items.reduce((total, item) => total + BigInt(item.quantity), 0n);
            return {
                items,
                distinctItemsCount: items.length,
                totalQuantity: safeNumber(totalQuantity, 'Cart total quantity'),
                originalItemsTotal: safeNumber(originalItemsTotal, 'Cart original total'),
                payableItemsTotal: safeNumber(payableItemsTotal, 'Cart payable total'),
                totalDiscount: safeNumber(originalItemsTotal - payableItemsTotal, 'Cart total discount'),
                currency: 'IRR',
                isCheckoutEligible: items.length > 0 && items.every(({ availabilityStatus }) => availabilityStatus === 'AVAILABLE'),
                updatedAt: cart.updatedAt.toISOString(),
            };
        }
    };
    return CartService = _classThis;
})();
export { CartService };
// هر ردیف را فقط از قیمت، تخفیف، موجودی و وضعیت فعلی کاتالوگ محاسبه می‌کند.
function projectItem(item) {
    const { product } = item.variant;
    const quantity = persistedQuantity(item.quantity);
    const originalUnitPrice = persistedMoney(product.originalPriceRial, 'Product original price');
    const payableUnitPrice = discountedPrice(product.originalPriceRial, product.discountPercent);
    const originalLineTotal = originalUnitPrice * BigInt(quantity);
    const payableLineTotal = payableUnitPrice * BigInt(quantity);
    const image = item.variant.image ?? product.images[0] ?? null;
    return {
        cartItemId: item.id,
        productId: product.id,
        variantId: item.variantId,
        name: product.name,
        description: product.description,
        mainImage: image === null ? null : publicImage(image),
        sku: item.variant.sku,
        color: item.variant.color,
        size: item.variant.size,
        specifications: persistedSpecifications(product.specifications),
        quantity,
        originalUnitPrice: safeNumber(originalUnitPrice, 'Cart original unit price'),
        payableUnitPrice: safeNumber(payableUnitPrice, 'Cart payable unit price'),
        unitDiscount: safeNumber(originalUnitPrice - payableUnitPrice, 'Cart unit discount'),
        originalLineTotal: safeNumber(originalLineTotal, 'Cart original line total'),
        payableLineTotal: safeNumber(payableLineTotal, 'Cart payable line total'),
        lineDiscount: safeNumber(originalLineTotal - payableLineTotal, 'Cart line discount'),
        availabilityStatus: product.status !== 'ACTIVE' || !item.variant.isActive
            ? 'INACTIVE'
            : item.variant.inventory === null || item.variant.inventory.onHandQuantity < quantity
                ? 'OUT_OF_STOCK'
                : 'AVAILABLE',
    };
}
// نبود رکورد سبد را به پاسخ خالی و پایدار تبدیل می‌کند و زمان ساختگی جاری تولید نمی‌کند.
function emptyCartResult() {
    return {
        items: [],
        distinctItemsCount: 0,
        totalQuantity: 0,
        originalItemsTotal: 0,
        payableItemsTotal: 0,
        totalDiscount: 0,
        currency: 'IRR',
        isCheckoutEligible: false,
        updatedAt: EMPTY_CART_UPDATED_AT,
    };
}
// قرارداد تصویر عمومی محصول را بدون تعریف شکل موازی بازاستفاده می‌کند.
function publicImage(image) {
    return {
        id: image.id,
        url: `/api/v1/catalog/product-images/${image.id}/content`,
        width: image.width,
        height: image.height,
        mediaType: image.mediaType,
    };
}
// تخفیف درصدی را با محاسبهٔ صحیح bigint و بدون اعتماد به مقدار محاسبه‌شدهٔ کلاینت اعمال می‌کند.
function discountedPrice(originalPrice, discountPercent) {
    if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 100) {
        throw new Error('Persisted Product discount is invalid.');
    }
    return persistedMoney((originalPrice * BigInt(100 - discountPercent)) / 100n, 'Product payable price');
}
// مبلغ پایدار را پیش از ورود به محاسبات سبد غیرمنفی نگه می‌دارد.
function persistedMoney(value, field) {
    if (value < 0n)
        throw new Error(`${field} is invalid.`);
    return value;
}
// کمیت ذخیره‌شده را با همان مرز عمومی درخواست‌های سبد تطبیق می‌دهد.
function persistedQuantity(value) {
    if (!Number.isInteger(value) || value < 1 || value > MAX_CART_ITEM_QUANTITY) {
        throw new Error('Persisted Cart quantity is invalid.');
    }
    return value;
}
// خروجی bigint را فقط در محدودهٔ صحیح و امن JSON به number تبدیل می‌کند.
function safeNumber(value, field) {
    const result = Number(value);
    if (!Number.isSafeInteger(result) || result < 0)
        throw new Error(`${field} is invalid.`);
    return result;
}
