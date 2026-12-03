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
import { ApiProperty } from '@nestjs/swagger';
import { PublicProductImageDto } from '../catalog/public-catalog.dto.js';
import { CartError } from './cart.errors.js';
export const MAX_CART_ITEM_QUANTITY = 99;
const CANONICAL_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const MAX_DATABASE_INTEGER = 2_147_483_647;
const CART_AVAILABILITY_STATUSES = ['AVAILABLE', 'OUT_OF_STOCK', 'INACTIVE'];
let AddCartItemRequestDto = (() => {
    let _variantId_decorators;
    let _variantId_initializers = [];
    let _variantId_extraInitializers = [];
    let _quantity_decorators;
    let _quantity_initializers = [];
    let _quantity_extraInitializers = [];
    return class AddCartItemRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _variantId_decorators = [ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })];
            _quantity_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_CART_ITEM_QUANTITY, example: 1 })];
            __esDecorate(null, null, _variantId_decorators, { kind: "field", name: "variantId", static: false, private: false, access: { has: obj => "variantId" in obj, get: obj => obj.variantId, set: (obj, value) => { obj.variantId = value; } }, metadata: _metadata }, _variantId_initializers, _variantId_extraInitializers);
            __esDecorate(null, null, _quantity_decorators, { kind: "field", name: "quantity", static: false, private: false, access: { has: obj => "quantity" in obj, get: obj => obj.quantity, set: (obj, value) => { obj.quantity = value; } }, metadata: _metadata }, _quantity_initializers, _quantity_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        variantId = __runInitializers(this, _variantId_initializers, void 0);
        quantity = (__runInitializers(this, _variantId_extraInitializers), __runInitializers(this, _quantity_initializers, void 0));
        constructor() {
            __runInitializers(this, _quantity_extraInitializers);
        }
    };
})();
export { AddCartItemRequestDto };
let UpdateCartItemRequestDto = (() => {
    let _quantity_decorators;
    let _quantity_initializers = [];
    let _quantity_extraInitializers = [];
    return class UpdateCartItemRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _quantity_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_CART_ITEM_QUANTITY, example: 2 })];
            __esDecorate(null, null, _quantity_decorators, { kind: "field", name: "quantity", static: false, private: false, access: { has: obj => "quantity" in obj, get: obj => obj.quantity, set: (obj, value) => { obj.quantity = value; } }, metadata: _metadata }, _quantity_initializers, _quantity_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        quantity = __runInitializers(this, _quantity_initializers, void 0);
        constructor() {
            __runInitializers(this, _quantity_extraInitializers);
        }
    };
})();
export { UpdateCartItemRequestDto };
let CartItemResultDto = (() => {
    let _cartItemId_decorators;
    let _cartItemId_initializers = [];
    let _cartItemId_extraInitializers = [];
    let _productId_decorators;
    let _productId_initializers = [];
    let _productId_extraInitializers = [];
    let _variantId_decorators;
    let _variantId_initializers = [];
    let _variantId_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    let _mainImage_decorators;
    let _mainImage_initializers = [];
    let _mainImage_extraInitializers = [];
    let _sku_decorators;
    let _sku_initializers = [];
    let _sku_extraInitializers = [];
    let _color_decorators;
    let _color_initializers = [];
    let _color_extraInitializers = [];
    let _size_decorators;
    let _size_initializers = [];
    let _size_extraInitializers = [];
    let _specifications_decorators;
    let _specifications_initializers = [];
    let _specifications_extraInitializers = [];
    let _quantity_decorators;
    let _quantity_initializers = [];
    let _quantity_extraInitializers = [];
    let _originalUnitPrice_decorators;
    let _originalUnitPrice_initializers = [];
    let _originalUnitPrice_extraInitializers = [];
    let _payableUnitPrice_decorators;
    let _payableUnitPrice_initializers = [];
    let _payableUnitPrice_extraInitializers = [];
    let _unitDiscount_decorators;
    let _unitDiscount_initializers = [];
    let _unitDiscount_extraInitializers = [];
    let _originalLineTotal_decorators;
    let _originalLineTotal_initializers = [];
    let _originalLineTotal_extraInitializers = [];
    let _payableLineTotal_decorators;
    let _payableLineTotal_initializers = [];
    let _payableLineTotal_extraInitializers = [];
    let _lineDiscount_decorators;
    let _lineDiscount_initializers = [];
    let _lineDiscount_extraInitializers = [];
    let _availabilityStatus_decorators;
    let _availabilityStatus_initializers = [];
    let _availabilityStatus_extraInitializers = [];
    return class CartItemResultDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _cartItemId_decorators = [ApiProperty({ format: 'uuid' })];
            _productId_decorators = [ApiProperty({ format: 'uuid' })];
            _variantId_decorators = [ApiProperty({ format: 'uuid' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 200 })];
            _description_decorators = [ApiProperty({ type: String, minLength: 1, maxLength: 200, nullable: true })];
            _mainImage_decorators = [ApiProperty({ type: () => PublicProductImageDto, nullable: true })];
            _sku_decorators = [ApiProperty({ minLength: 1, maxLength: 64 })];
            _color_decorators = [ApiProperty({ type: String, minLength: 1, maxLength: 80, nullable: true })];
            _size_decorators = [ApiProperty({ type: String, minLength: 1, maxLength: 80, nullable: true })];
            _specifications_decorators = [ApiProperty({ type: 'object', additionalProperties: true, example: { جنس: 'کتان' } })];
            _quantity_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_CART_ITEM_QUANTITY })];
            _originalUnitPrice_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _payableUnitPrice_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _unitDiscount_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _originalLineTotal_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _payableLineTotal_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _lineDiscount_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _availabilityStatus_decorators = [ApiProperty({ enum: CART_AVAILABILITY_STATUSES })];
            __esDecorate(null, null, _cartItemId_decorators, { kind: "field", name: "cartItemId", static: false, private: false, access: { has: obj => "cartItemId" in obj, get: obj => obj.cartItemId, set: (obj, value) => { obj.cartItemId = value; } }, metadata: _metadata }, _cartItemId_initializers, _cartItemId_extraInitializers);
            __esDecorate(null, null, _productId_decorators, { kind: "field", name: "productId", static: false, private: false, access: { has: obj => "productId" in obj, get: obj => obj.productId, set: (obj, value) => { obj.productId = value; } }, metadata: _metadata }, _productId_initializers, _productId_extraInitializers);
            __esDecorate(null, null, _variantId_decorators, { kind: "field", name: "variantId", static: false, private: false, access: { has: obj => "variantId" in obj, get: obj => obj.variantId, set: (obj, value) => { obj.variantId = value; } }, metadata: _metadata }, _variantId_initializers, _variantId_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
            __esDecorate(null, null, _mainImage_decorators, { kind: "field", name: "mainImage", static: false, private: false, access: { has: obj => "mainImage" in obj, get: obj => obj.mainImage, set: (obj, value) => { obj.mainImage = value; } }, metadata: _metadata }, _mainImage_initializers, _mainImage_extraInitializers);
            __esDecorate(null, null, _sku_decorators, { kind: "field", name: "sku", static: false, private: false, access: { has: obj => "sku" in obj, get: obj => obj.sku, set: (obj, value) => { obj.sku = value; } }, metadata: _metadata }, _sku_initializers, _sku_extraInitializers);
            __esDecorate(null, null, _color_decorators, { kind: "field", name: "color", static: false, private: false, access: { has: obj => "color" in obj, get: obj => obj.color, set: (obj, value) => { obj.color = value; } }, metadata: _metadata }, _color_initializers, _color_extraInitializers);
            __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
            __esDecorate(null, null, _specifications_decorators, { kind: "field", name: "specifications", static: false, private: false, access: { has: obj => "specifications" in obj, get: obj => obj.specifications, set: (obj, value) => { obj.specifications = value; } }, metadata: _metadata }, _specifications_initializers, _specifications_extraInitializers);
            __esDecorate(null, null, _quantity_decorators, { kind: "field", name: "quantity", static: false, private: false, access: { has: obj => "quantity" in obj, get: obj => obj.quantity, set: (obj, value) => { obj.quantity = value; } }, metadata: _metadata }, _quantity_initializers, _quantity_extraInitializers);
            __esDecorate(null, null, _originalUnitPrice_decorators, { kind: "field", name: "originalUnitPrice", static: false, private: false, access: { has: obj => "originalUnitPrice" in obj, get: obj => obj.originalUnitPrice, set: (obj, value) => { obj.originalUnitPrice = value; } }, metadata: _metadata }, _originalUnitPrice_initializers, _originalUnitPrice_extraInitializers);
            __esDecorate(null, null, _payableUnitPrice_decorators, { kind: "field", name: "payableUnitPrice", static: false, private: false, access: { has: obj => "payableUnitPrice" in obj, get: obj => obj.payableUnitPrice, set: (obj, value) => { obj.payableUnitPrice = value; } }, metadata: _metadata }, _payableUnitPrice_initializers, _payableUnitPrice_extraInitializers);
            __esDecorate(null, null, _unitDiscount_decorators, { kind: "field", name: "unitDiscount", static: false, private: false, access: { has: obj => "unitDiscount" in obj, get: obj => obj.unitDiscount, set: (obj, value) => { obj.unitDiscount = value; } }, metadata: _metadata }, _unitDiscount_initializers, _unitDiscount_extraInitializers);
            __esDecorate(null, null, _originalLineTotal_decorators, { kind: "field", name: "originalLineTotal", static: false, private: false, access: { has: obj => "originalLineTotal" in obj, get: obj => obj.originalLineTotal, set: (obj, value) => { obj.originalLineTotal = value; } }, metadata: _metadata }, _originalLineTotal_initializers, _originalLineTotal_extraInitializers);
            __esDecorate(null, null, _payableLineTotal_decorators, { kind: "field", name: "payableLineTotal", static: false, private: false, access: { has: obj => "payableLineTotal" in obj, get: obj => obj.payableLineTotal, set: (obj, value) => { obj.payableLineTotal = value; } }, metadata: _metadata }, _payableLineTotal_initializers, _payableLineTotal_extraInitializers);
            __esDecorate(null, null, _lineDiscount_decorators, { kind: "field", name: "lineDiscount", static: false, private: false, access: { has: obj => "lineDiscount" in obj, get: obj => obj.lineDiscount, set: (obj, value) => { obj.lineDiscount = value; } }, metadata: _metadata }, _lineDiscount_initializers, _lineDiscount_extraInitializers);
            __esDecorate(null, null, _availabilityStatus_decorators, { kind: "field", name: "availabilityStatus", static: false, private: false, access: { has: obj => "availabilityStatus" in obj, get: obj => obj.availabilityStatus, set: (obj, value) => { obj.availabilityStatus = value; } }, metadata: _metadata }, _availabilityStatus_initializers, _availabilityStatus_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        cartItemId = __runInitializers(this, _cartItemId_initializers, void 0);
        productId = (__runInitializers(this, _cartItemId_extraInitializers), __runInitializers(this, _productId_initializers, void 0));
        variantId = (__runInitializers(this, _productId_extraInitializers), __runInitializers(this, _variantId_initializers, void 0));
        name = (__runInitializers(this, _variantId_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        description = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _description_initializers, void 0));
        mainImage = (__runInitializers(this, _description_extraInitializers), __runInitializers(this, _mainImage_initializers, void 0));
        sku = (__runInitializers(this, _mainImage_extraInitializers), __runInitializers(this, _sku_initializers, void 0));
        color = (__runInitializers(this, _sku_extraInitializers), __runInitializers(this, _color_initializers, void 0));
        size = (__runInitializers(this, _color_extraInitializers), __runInitializers(this, _size_initializers, void 0));
        specifications = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _specifications_initializers, void 0));
        quantity = (__runInitializers(this, _specifications_extraInitializers), __runInitializers(this, _quantity_initializers, void 0));
        originalUnitPrice = (__runInitializers(this, _quantity_extraInitializers), __runInitializers(this, _originalUnitPrice_initializers, void 0));
        payableUnitPrice = (__runInitializers(this, _originalUnitPrice_extraInitializers), __runInitializers(this, _payableUnitPrice_initializers, void 0));
        unitDiscount = (__runInitializers(this, _payableUnitPrice_extraInitializers), __runInitializers(this, _unitDiscount_initializers, void 0));
        originalLineTotal = (__runInitializers(this, _unitDiscount_extraInitializers), __runInitializers(this, _originalLineTotal_initializers, void 0));
        payableLineTotal = (__runInitializers(this, _originalLineTotal_extraInitializers), __runInitializers(this, _payableLineTotal_initializers, void 0));
        lineDiscount = (__runInitializers(this, _payableLineTotal_extraInitializers), __runInitializers(this, _lineDiscount_initializers, void 0));
        availabilityStatus = (__runInitializers(this, _lineDiscount_extraInitializers), __runInitializers(this, _availabilityStatus_initializers, void 0));
        constructor() {
            __runInitializers(this, _availabilityStatus_extraInitializers);
        }
    };
})();
export { CartItemResultDto };
let CartResultDto = (() => {
    let _items_decorators;
    let _items_initializers = [];
    let _items_extraInitializers = [];
    let _distinctItemsCount_decorators;
    let _distinctItemsCount_initializers = [];
    let _distinctItemsCount_extraInitializers = [];
    let _totalQuantity_decorators;
    let _totalQuantity_initializers = [];
    let _totalQuantity_extraInitializers = [];
    let _originalItemsTotal_decorators;
    let _originalItemsTotal_initializers = [];
    let _originalItemsTotal_extraInitializers = [];
    let _payableItemsTotal_decorators;
    let _payableItemsTotal_initializers = [];
    let _payableItemsTotal_extraInitializers = [];
    let _totalDiscount_decorators;
    let _totalDiscount_initializers = [];
    let _totalDiscount_extraInitializers = [];
    let _currency_decorators;
    let _currency_initializers = [];
    let _currency_extraInitializers = [];
    let _isCheckoutEligible_decorators;
    let _isCheckoutEligible_initializers = [];
    let _isCheckoutEligible_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    return class CartResultDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _items_decorators = [ApiProperty({ type: () => CartItemResultDto, isArray: true })];
            _distinctItemsCount_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })];
            _totalQuantity_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })];
            _originalItemsTotal_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _payableItemsTotal_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _totalDiscount_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _currency_decorators = [ApiProperty({ enum: ['IRR'], example: 'IRR' })];
            _isCheckoutEligible_decorators = [ApiProperty()];
            _updatedAt_decorators = [ApiProperty({ format: 'date-time', example: '2026-12-03T10:30:00.000Z' })];
            __esDecorate(null, null, _items_decorators, { kind: "field", name: "items", static: false, private: false, access: { has: obj => "items" in obj, get: obj => obj.items, set: (obj, value) => { obj.items = value; } }, metadata: _metadata }, _items_initializers, _items_extraInitializers);
            __esDecorate(null, null, _distinctItemsCount_decorators, { kind: "field", name: "distinctItemsCount", static: false, private: false, access: { has: obj => "distinctItemsCount" in obj, get: obj => obj.distinctItemsCount, set: (obj, value) => { obj.distinctItemsCount = value; } }, metadata: _metadata }, _distinctItemsCount_initializers, _distinctItemsCount_extraInitializers);
            __esDecorate(null, null, _totalQuantity_decorators, { kind: "field", name: "totalQuantity", static: false, private: false, access: { has: obj => "totalQuantity" in obj, get: obj => obj.totalQuantity, set: (obj, value) => { obj.totalQuantity = value; } }, metadata: _metadata }, _totalQuantity_initializers, _totalQuantity_extraInitializers);
            __esDecorate(null, null, _originalItemsTotal_decorators, { kind: "field", name: "originalItemsTotal", static: false, private: false, access: { has: obj => "originalItemsTotal" in obj, get: obj => obj.originalItemsTotal, set: (obj, value) => { obj.originalItemsTotal = value; } }, metadata: _metadata }, _originalItemsTotal_initializers, _originalItemsTotal_extraInitializers);
            __esDecorate(null, null, _payableItemsTotal_decorators, { kind: "field", name: "payableItemsTotal", static: false, private: false, access: { has: obj => "payableItemsTotal" in obj, get: obj => obj.payableItemsTotal, set: (obj, value) => { obj.payableItemsTotal = value; } }, metadata: _metadata }, _payableItemsTotal_initializers, _payableItemsTotal_extraInitializers);
            __esDecorate(null, null, _totalDiscount_decorators, { kind: "field", name: "totalDiscount", static: false, private: false, access: { has: obj => "totalDiscount" in obj, get: obj => obj.totalDiscount, set: (obj, value) => { obj.totalDiscount = value; } }, metadata: _metadata }, _totalDiscount_initializers, _totalDiscount_extraInitializers);
            __esDecorate(null, null, _currency_decorators, { kind: "field", name: "currency", static: false, private: false, access: { has: obj => "currency" in obj, get: obj => obj.currency, set: (obj, value) => { obj.currency = value; } }, metadata: _metadata }, _currency_initializers, _currency_extraInitializers);
            __esDecorate(null, null, _isCheckoutEligible_decorators, { kind: "field", name: "isCheckoutEligible", static: false, private: false, access: { has: obj => "isCheckoutEligible" in obj, get: obj => obj.isCheckoutEligible, set: (obj, value) => { obj.isCheckoutEligible = value; } }, metadata: _metadata }, _isCheckoutEligible_initializers, _isCheckoutEligible_extraInitializers);
            __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        items = __runInitializers(this, _items_initializers, void 0);
        distinctItemsCount = (__runInitializers(this, _items_extraInitializers), __runInitializers(this, _distinctItemsCount_initializers, void 0));
        totalQuantity = (__runInitializers(this, _distinctItemsCount_extraInitializers), __runInitializers(this, _totalQuantity_initializers, void 0));
        originalItemsTotal = (__runInitializers(this, _totalQuantity_extraInitializers), __runInitializers(this, _originalItemsTotal_initializers, void 0));
        payableItemsTotal = (__runInitializers(this, _originalItemsTotal_extraInitializers), __runInitializers(this, _payableItemsTotal_initializers, void 0));
        totalDiscount = (__runInitializers(this, _payableItemsTotal_extraInitializers), __runInitializers(this, _totalDiscount_initializers, void 0));
        currency = (__runInitializers(this, _totalDiscount_extraInitializers), __runInitializers(this, _currency_initializers, void 0));
        isCheckoutEligible = (__runInitializers(this, _currency_extraInitializers), __runInitializers(this, _isCheckoutEligible_initializers, void 0));
        updatedAt = (__runInitializers(this, _isCheckoutEligible_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
})();
export { CartResultDto };
let CartIndicatorResultDto = (() => {
    let _totalQuantity_decorators;
    let _totalQuantity_initializers = [];
    let _totalQuantity_extraInitializers = [];
    return class CartIndicatorResultDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _totalQuantity_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })];
            __esDecorate(null, null, _totalQuantity_decorators, { kind: "field", name: "totalQuantity", static: false, private: false, access: { has: obj => "totalQuantity" in obj, get: obj => obj.totalQuantity, set: (obj, value) => { obj.totalQuantity = value; } }, metadata: _metadata }, _totalQuantity_initializers, _totalQuantity_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        totalQuantity = __runInitializers(this, _totalQuantity_initializers, void 0);
        constructor() {
            __runInitializers(this, _totalQuantity_extraInitializers);
        }
    };
})();
export { CartIndicatorResultDto };
// شناسهٔ آیتم مسیر را پیش از دسترسی به داده‌ها به UUID استاندارد محدود می‌کند.
export function parseCartItemId(value) {
    if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) {
        throw new CartError('VALIDATION_FAILED', ['itemId']);
    }
    return value;
}
// بدنهٔ افزودن را بدون پذیرش کلید ناشناخته و با شناسهٔ واریانت معتبر می‌پذیرد.
export function parseAddCartItemRequest(body) {
    if (!isRecord(body) || !hasExactKeys(body, ['variantId', 'quantity'])) {
        throw new CartError('VALIDATION_FAILED');
    }
    if (typeof body.variantId !== 'string' || !CANONICAL_UUID_PATTERN.test(body.variantId)) {
        throw new CartError('VALIDATION_FAILED', ['variantId']);
    }
    return {
        variantId: body.variantId,
        quantity: parseCartQuantity(body.quantity),
    };
}
// بدنهٔ ویرایش را به کمیت مطلق مثبت و همان سقف افزودن محدود می‌کند.
export function parseUpdateCartItemRequest(body) {
    if (!isRecord(body) || !hasExactKeys(body, ['quantity'])) {
        throw new CartError('VALIDATION_FAILED');
    }
    return { quantity: parseCartQuantity(body.quantity) };
}
function isRecord(value) {
    return value !== null && !Array.isArray(value) && typeof value === 'object';
}
function hasExactKeys(record, expected) {
    const keys = Object.keys(record);
    return keys.length === expected.length && expected.every((key) => key in record);
}
// کمیت را فقط به‌صورت عدد صحیح مثبت در محدودهٔ عمومی هر ردیف می‌پذیرد.
function parseCartQuantity(value) {
    if (typeof value !== 'number' ||
        !Number.isInteger(value) ||
        value < 1 ||
        value > MAX_CART_ITEM_QUANTITY) {
        throw new CartError('CART_QUANTITY_INVALID', ['quantity']);
    }
    return value;
}
