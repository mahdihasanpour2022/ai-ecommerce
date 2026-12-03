var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiExtension, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { OptionalCustomerAccessGuard } from '../customer-authentication/customer-access.guard.js';
import { ProductError, toProductHttpException } from './product.errors.js';
import { ApiSuccess } from '../http/api-response.js';
import { parsePublicProductListQuery, PublicCategoryDto, publicCatalogUuid, PublicProductDetailDto, PublicProductListResponseDto, PublicProductPriceRangeDto, } from './public-catalog.dto.js';
import { PublicProductColorOptionDto, PublicProductSizeOptionDto, } from './product-option.dto.js';
let PublicCatalogController = (() => {
    let _classDecorators = [Controller('catalog')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _categories_decorators;
    let _colors_decorators;
    let _sizes_decorators;
    let _priceRange_decorators;
    let _products_decorators;
    let _product_decorators;
    var PublicCatalogController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _categories_decorators = [Get('categories'), ApiTags('site / categories'), ApiSuccess({
                    code: 'CATEGORIES_FETCHED',
                    message: 'دسته‌بندی‌ها با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), ApiOperation({ summary: 'Return the complete bounded public Category tree' }), ApiResponse({ status: 200, type: PublicCategoryDto, isArray: true }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _colors_decorators = [Get('product-options/colors'), ApiTags('site / products'), ApiSuccess({
                    code: 'PRODUCT_COLOR_OPTIONS_FETCHED',
                    message: 'گزینه‌های رنگ محصول با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), ApiOperation({ summary: 'Return supported public Product color options' }), ApiResponse({ status: 200, type: PublicProductColorOptionDto, isArray: true })];
            _sizes_decorators = [Get('product-options/sizes'), ApiTags('site / products'), ApiSuccess({
                    code: 'PRODUCT_SIZE_OPTIONS_FETCHED',
                    message: 'گزینه‌های سایز محصول با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), ApiOperation({ summary: 'Return supported public Product size options' }), ApiResponse({ status: 200, type: PublicProductSizeOptionDto, isArray: true })];
            _priceRange_decorators = [Get('product-options/price-range'), ApiTags('site / products'), ApiSuccess({
                    code: 'PRODUCT_PRICE_RANGE_FETCHED',
                    message: 'بازه قیمت محصولات با موفقیت دریافت شد.',
                    kind: 'single',
                }), ApiOperation({ summary: 'Return the public Active Product price bounds in rial' }), ApiResponse({ status: 200, type: PublicProductPriceRangeDto })];
            _products_decorators = [Get('products'), ApiTags('site / products'), ApiExtension('x-api-response-kind', 'page'), ApiSuccess({
                    code: 'PRODUCTS_FETCHED',
                    message: 'محصولات با موفقیت دریافت شدند.',
                    kind: 'page',
                    countProperty: 'totalItems',
                }), ApiOperation({ summary: 'Return deterministic page-bounded Active Product summaries' }), ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, example: 1 }), ApiQuery({
                    name: 'pageSize',
                    required: false,
                    type: Number,
                    minimum: 1,
                    maximum: 60,
                    example: 24,
                }), ApiQuery({
                    name: 'name',
                    required: false,
                    type: String,
                    minLength: 0,
                    maxLength: 200,
                    description: 'Case-insensitive partial Product-name search; a blank value returns an empty page.',
                }), ApiQuery({
                    name: 'categories',
                    required: false,
                    type: String,
                    format: 'uuid',
                    isArray: true,
                    description: 'Repeat the query parameter to match Products in any supplied Category.',
                }), ApiQuery({
                    name: 'tags',
                    required: false,
                    type: String,
                    isArray: true,
                    pattern: '^[a-z]+(?:_[a-z]+)*$',
                    description: 'Repeat the query parameter to match Products having any supplied tag.',
                }), ApiQuery({
                    name: 'color',
                    required: false,
                    type: String,
                    minLength: 1,
                    maxLength: 80,
                    description: 'Match Products having an Active Variant with this normalized color.',
                }), ApiQuery({
                    name: 'size',
                    required: false,
                    type: String,
                    minLength: 1,
                    maxLength: 80,
                    description: 'Match Products having an Active Variant with this normalized size.',
                }), ApiQuery({
                    name: 'minimumPriceRial',
                    required: false,
                    type: Number,
                    minimum: 0,
                    maximum: Number.MAX_SAFE_INTEGER,
                }), ApiQuery({
                    name: 'maximumPriceRial',
                    required: false,
                    type: Number,
                    minimum: 0,
                    maximum: Number.MAX_SAFE_INTEGER,
                }), ApiResponse({ status: 200, type: PublicProductListResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'CATEGORY_NOT_FOUND.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _product_decorators = [Get('products/:productId'), UseGuards(OptionalCustomerAccessGuard), ApiTags('site / products'), ApiSuccess({ code: 'PRODUCT_FETCHED', message: 'محصول با موفقیت دریافت شد.', kind: 'single' }), ApiOperation({
                    summary: 'Return public detail for one Active Product with optional Customer Favorite state',
                }), ApiParam({ name: 'productId', format: 'uuid' }), ApiResponse({
                    status: 200,
                    type: PublicProductDetailDto,
                    headers: {
                        'Cache-Control': {
                            description: 'Personalized responses are never stored in a shared cache.',
                            schema: { type: 'string', example: 'private, no-store' },
                        },
                    },
                }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            __esDecorate(this, null, _categories_decorators, { kind: "method", name: "categories", static: false, private: false, access: { has: obj => "categories" in obj, get: obj => obj.categories }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _colors_decorators, { kind: "method", name: "colors", static: false, private: false, access: { has: obj => "colors" in obj, get: obj => obj.colors }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _sizes_decorators, { kind: "method", name: "sizes", static: false, private: false, access: { has: obj => "sizes" in obj, get: obj => obj.sizes }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _priceRange_decorators, { kind: "method", name: "priceRange", static: false, private: false, access: { has: obj => "priceRange" in obj, get: obj => obj.priceRange }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _products_decorators, { kind: "method", name: "products", static: false, private: false, access: { has: obj => "products" in obj, get: obj => obj.products }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _product_decorators, { kind: "method", name: "product", static: false, private: false, access: { has: obj => "product" in obj, get: obj => obj.product }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            PublicCatalogController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        catalog = __runInitializers(this, _instanceExtraInitializers);
        constructor(catalog) {
            this.catalog = catalog;
        }
        categories() {
            return this.handle(() => this.catalog.categories());
        }
        colors() {
            return this.handle(() => this.catalog.colors());
        }
        sizes() {
            return this.catalog.sizes();
        }
        priceRange() {
            return this.handle(() => this.catalog.priceRange());
        }
        products(query) {
            return this.handle(() => this.catalog.products(parsePublicProductListQuery(query)));
        }
        product(productId, authentication) {
            return this.handle(() => this.catalog.product(publicCatalogUuid(productId, 'productId'), authentication?.customer.id ?? null));
        }
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof ProductError)
                    throw toProductHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return PublicCatalogController = _classThis;
})();
export { PublicCatalogController };
