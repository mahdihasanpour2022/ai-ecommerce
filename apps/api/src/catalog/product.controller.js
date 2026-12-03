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
import { Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, UseGuards, } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiExtension, ApiHeader, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { ProductStatus } from '../generated/prisma/enums.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { CreateProductRequestDto, CreateVariantRequestDto, parseCatalogUuid, parseCreateProductRequest, parseCreateVariantRequest, parseProductListQuery, parseUpdateProductRequest, parseUpdateVariantRequest, ProductDetailDto, ProductListResponseDto, ProductVariantResponseDto, UpdateProductRequestDto, UpdateVariantRequestDto, } from './product.dto.js';
import { ProductError, toProductHttpException } from './product.errors.js';
import { ApiSuccess } from '../http/api-response.js';
const CSRF_HEADER = {
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
    schema: { type: 'string' },
};
let ProductController = (() => {
    let _classDecorators = [ApiTags('panel / products'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _list_decorators;
    let _detail_decorators;
    let _create_decorators;
    let _update_decorators;
    let _delete_decorators;
    let _createVariant_decorators;
    let _updateVariant_decorators;
    let _deleteVariant_decorators;
    var ProductController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _list_decorators = [Get('products'), ApiExtension('x-api-response-kind', 'page'), ApiSuccess({
                    code: 'PRODUCTS_FETCHED',
                    message: 'محصولات با موفقیت دریافت شدند.',
                    kind: 'page',
                    countProperty: 'totalItems',
                }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return deterministic page-bounded protected Product summaries' }), ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, example: 1 }), ApiQuery({
                    name: 'pageSize',
                    required: false,
                    type: Number,
                    minimum: 1,
                    maximum: 100,
                    example: 25,
                }), ApiQuery({ name: 'categoryId', required: false, type: String, format: 'uuid' }), ApiQuery({ name: 'name', required: false, type: String, minLength: 1, maxLength: 200 }), ApiQuery({
                    name: 'tags',
                    required: false,
                    type: String,
                    isArray: true,
                    pattern: '^[a-z]+(?:_[a-z]+)*$',
                    description: 'Repeat the query parameter to match Products having any supplied tag.',
                }), ApiQuery({ name: 'size', required: false, type: String, minLength: 1, maxLength: 80 }), ApiQuery({ name: 'color', required: false, type: String, minLength: 1, maxLength: 80 }), ApiQuery({ name: 'status', required: false, enum: ProductStatus }), ApiQuery({ name: 'availability', required: false, enum: ['IN_STOCK', 'OUT_OF_STOCK'] }), ApiQuery({ name: 'createdFrom', required: false, type: String, format: 'date-time' }), ApiQuery({ name: 'createdTo', required: false, type: String, format: 'date-time' }), ApiQuery({ name: 'minimumPriceRial', required: false, type: Number, minimum: 10, multipleOf: 10 }), ApiQuery({ name: 'maximumPriceRial', required: false, type: Number, minimum: 10, multipleOf: 10 }), ApiQuery({
                    name: 'maximumDiscountPercent',
                    required: false,
                    type: Number,
                    minimum: 0,
                    maximum: 100,
                    description: 'Return products whose discount percentage is less than or equal to this value.',
                }), ApiResponse({ status: 200, type: ProductListResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _detail_decorators = [Get('products/:productId'), ApiSuccess({ code: 'PRODUCT_FETCHED', message: 'محصول با موفقیت دریافت شد.', kind: 'single' }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return protected Product detail with Variants and exact Inventory' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiResponse({ status: 200, type: ProductDetailDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _create_decorators = [Post('products'), ApiSuccess({ code: 'PRODUCT_CREATED', message: 'محصول با موفقیت ایجاد شد.', kind: 'single' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Atomically create a Draft Product, initial Variants, and Inventory' }), ApiBody({ type: CreateProductRequestDto }), ApiResponse({ status: 201, type: ProductDetailDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _update_decorators = [Patch('products/:productId'), ApiSuccess({ code: 'PRODUCT_UPDATED', message: 'محصول با موفقیت ویرایش شد.', kind: 'single' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Update Product fields or perform an accepted lifecycle transition' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiBody({ type: UpdateProductRequestDto }), ApiResponse({ status: 200, type: ProductDetailDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _delete_decorators = [Delete('products/:productId'), ApiSuccess({
                    code: 'PRODUCT_DELETED',
                    message: 'محصول با موفقیت حذف شد.',
                    kind: 'none',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Permanently delete a Product and its complete owned aggregate' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiResponse({ status: 200, description: 'Product permanently deleted.' }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _createVariant_decorators = [Post('products/:productId/variants'), ApiSuccess({
                    code: 'PRODUCT_VARIANT_CREATED',
                    message: 'تنوع محصول با موفقیت ایجاد شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Create a retained Product Variant and its Inventory atomically' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiBody({ type: CreateVariantRequestDto }), ApiResponse({ status: 201, type: ProductVariantResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _updateVariant_decorators = [Patch('variants/:variantId'), ApiSuccess({
                    code: 'PRODUCT_VARIANT_UPDATED',
                    message: 'تنوع محصول با موفقیت ویرایش شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Update or reactivate a retained Product Variant' }), ApiParam({ name: 'variantId', format: 'uuid' }), ApiBody({ type: UpdateVariantRequestDto }), ApiResponse({ status: 200, type: ProductVariantResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _deleteVariant_decorators = [Delete('variants/:variantId'), HttpCode(HttpStatus.OK), ApiSuccess({
                    code: 'PRODUCT_VARIANT_DELETED',
                    message: 'واریانت محصول با موفقیت حذف شد.',
                    kind: 'none',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Permanently delete an eligible Product Variant' }), ApiParam({ name: 'variantId', format: 'uuid' }), ApiResponse({ status: 200 }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto })];
            __esDecorate(this, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: obj => "list" in obj, get: obj => obj.list }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _detail_decorators, { kind: "method", name: "detail", static: false, private: false, access: { has: obj => "detail" in obj, get: obj => obj.detail }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: obj => "create" in obj, get: obj => obj.create }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: obj => "update" in obj, get: obj => obj.update }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _delete_decorators, { kind: "method", name: "delete", static: false, private: false, access: { has: obj => "delete" in obj, get: obj => obj.delete }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _createVariant_decorators, { kind: "method", name: "createVariant", static: false, private: false, access: { has: obj => "createVariant" in obj, get: obj => obj.createVariant }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _updateVariant_decorators, { kind: "method", name: "updateVariant", static: false, private: false, access: { has: obj => "updateVariant" in obj, get: obj => obj.updateVariant }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _deleteVariant_decorators, { kind: "method", name: "deleteVariant", static: false, private: false, access: { has: obj => "deleteVariant" in obj, get: obj => obj.deleteVariant }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        products = __runInitializers(this, _instanceExtraInitializers);
        constructor(products) {
            this.products = products;
        }
        async list(query) {
            return this.handle(() => this.products.list(parseProductListQuery(query)));
        }
        async detail(productId) {
            return this.handle(() => this.products.detail(parseCatalogUuid(productId, 'productId')));
        }
        async create(body) {
            return this.handle(() => this.products.create(parseCreateProductRequest(body)));
        }
        async update(productId, body) {
            return this.handle(() => this.products.update(parseCatalogUuid(productId, 'productId'), parseUpdateProductRequest(body)));
        }
        async delete(productId) {
            await this.handle(() => this.products.delete(parseCatalogUuid(productId, 'productId')));
        }
        async createVariant(productId, body) {
            return this.handle(() => this.products.createVariant(parseCatalogUuid(productId, 'productId'), parseCreateVariantRequest(body)));
        }
        async updateVariant(variantId, body) {
            return this.handle(() => this.products.updateVariant(parseCatalogUuid(variantId, 'variantId'), parseUpdateVariantRequest(body)));
        }
        async deleteVariant(variantId) {
            await this.handle(() => this.products.deleteVariant(parseCatalogUuid(variantId, 'variantId')));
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
    return ProductController = _classThis;
})();
export { ProductController };
