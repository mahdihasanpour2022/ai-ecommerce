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
import { Controller, Delete, Get, HttpCode, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiBody, ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { ApiSuccess } from '../http/api-response.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { PublicProductColorOptionDto, parseProductColorName, parseProductColorRequest, parseProductSizeName, parseProductSizeRequest, parseProductTagName, parseProductTagRequest, ProductColorRequestDto, ProductSizeRequestDto, ProductTagOptionDto, ProductTagRequestDto, PublicProductSizeOptionDto, ProductStatusOptionDto, } from './product-option.dto.js';
import { ProductOptionError, toProductOptionHttpException } from './product-option.errors.js';
const CSRF_HEADER = {
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
    schema: { type: 'string' },
};
let ProductOptionController = (() => {
    let _classDecorators = [ApiTags('panel / product-options'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog/product-options')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _tags_decorators;
    let _createTag_decorators;
    let _updateTag_decorators;
    let _deleteTag_decorators;
    let _sizes_decorators;
    let _createSize_decorators;
    let _updateSize_decorators;
    let _deleteSize_decorators;
    let _colors_decorators;
    let _createColor_decorators;
    let _updateColor_decorators;
    let _deleteColor_decorators;
    let _statuses_decorators;
    var ProductOptionController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _tags_decorators = [Get('tags'), ApiSuccess({
                    code: 'PRODUCT_TAG_OPTIONS_FETCHED',
                    message: 'برچسب‌های محصول با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return the managed Product tags' }), ApiResponse({ status: 200, type: ProductTagOptionDto, isArray: true }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto })];
            _createTag_decorators = [Post('tags'), ApiSuccess({ code: 'PRODUCT_TAG_CREATED', message: 'برچسب با موفقیت ایجاد شد.', kind: 'single' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Create a managed Product tag' }), ApiBody({ type: ProductTagRequestDto }), ApiResponse({ status: 201, type: ProductTagOptionDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto })];
            _updateTag_decorators = [Patch('tags/:englishTagName'), ApiSuccess({ code: 'PRODUCT_TAG_UPDATED', message: 'برچسب با موفقیت ویرایش شد.', kind: 'single' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Update a managed Product tag' }), ApiParam({ name: 'englishTagName', example: 'red_cap' }), ApiBody({ type: ProductTagRequestDto }), ApiResponse({ status: 200, type: ProductTagOptionDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto })];
            _deleteTag_decorators = [Delete('tags/:englishTagName'), HttpCode(200), ApiSuccess({ code: 'PRODUCT_TAG_DELETED', message: 'برچسب با موفقیت حذف شد.', kind: 'none' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Delete a managed Product tag' }), ApiParam({ name: 'englishTagName', example: 'red_cap' }), ApiResponse({ status: 200, description: 'Product tag deleted successfully.' }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto })];
            _sizes_decorators = [Get('sizes'), ApiSuccess({
                    code: 'PRODUCT_SIZE_OPTIONS_FETCHED',
                    message: 'گزینه‌های سایز محصول با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return the server-owned Product size options' }), ApiResponse({ status: 200, type: PublicProductSizeOptionDto, isArray: true }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto })];
            _createSize_decorators = [Post('sizes'), ApiSuccess({
                    code: 'PRODUCT_SIZE_CREATED',
                    message: 'سایز محصول با موفقیت ایجاد شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Create a shared Product size option' }), ApiBody({ type: ProductSizeRequestDto }), ApiResponse({ status: 201, type: PublicProductSizeOptionDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _updateSize_decorators = [Patch('sizes/:englishSizeName'), ApiSuccess({
                    code: 'PRODUCT_SIZE_UPDATED',
                    message: 'سایز محصول با موفقیت ویرایش شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Update a shared Product size option' }), ApiParam({ name: 'englishSizeName', example: 'x-large' }), ApiBody({ type: ProductSizeRequestDto }), ApiResponse({ status: 200, type: PublicProductSizeOptionDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _deleteSize_decorators = [Delete('sizes/:englishSizeName'), HttpCode(200), ApiSuccess({
                    code: 'PRODUCT_SIZE_DELETED',
                    message: 'سایز محصول با موفقیت حذف شد.',
                    kind: 'none',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Delete a Product size option from the shared catalog' }), ApiParam({ name: 'englishSizeName', example: 'x-large' }), ApiResponse({ status: 200, description: 'Product size deleted successfully.' }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _colors_decorators = [Get('colors'), ApiSuccess({
                    code: 'PRODUCT_COLOR_OPTIONS_FETCHED',
                    message: 'گزینه‌های رنگ محصول با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return the server-owned Product color options and hex codes' }), ApiResponse({ status: 200, type: PublicProductColorOptionDto, isArray: true }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto })];
            _createColor_decorators = [Post('colors'), ApiSuccess({
                    code: 'PRODUCT_COLOR_CREATED',
                    message: 'رنگ محصول با موفقیت ایجاد شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Create a shared Product color option' }), ApiBody({ type: ProductColorRequestDto }), ApiResponse({ status: 201, type: PublicProductColorOptionDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _updateColor_decorators = [Patch('colors/:englishColorName'), ApiSuccess({
                    code: 'PRODUCT_COLOR_UPDATED',
                    message: 'رنگ محصول با موفقیت ویرایش شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Update a shared Product color option' }), ApiParam({ name: 'englishColorName', example: 'blue' }), ApiBody({ type: ProductColorRequestDto }), ApiResponse({ status: 200, type: PublicProductColorOptionDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _deleteColor_decorators = [Delete('colors/:englishColorName'), HttpCode(200), ApiSuccess({
                    code: 'PRODUCT_COLOR_DELETED',
                    message: 'رنگ محصول با موفقیت حذف شد.',
                    kind: 'none',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Delete a Product color option from the shared catalog' }), ApiParam({ name: 'englishColorName', example: 'blue' }), ApiResponse({ status: 200, description: 'Product color deleted successfully.' }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _statuses_decorators = [Get('statuses'), ApiSuccess({
                    code: 'PRODUCT_STATUS_OPTIONS_FETCHED',
                    message: 'گزینه‌های وضعیت محصول با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return the server-owned Product status names' }), ApiResponse({ status: 200, type: ProductStatusOptionDto, isArray: true }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto })];
            __esDecorate(this, null, _tags_decorators, { kind: "method", name: "tags", static: false, private: false, access: { has: obj => "tags" in obj, get: obj => obj.tags }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _createTag_decorators, { kind: "method", name: "createTag", static: false, private: false, access: { has: obj => "createTag" in obj, get: obj => obj.createTag }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _updateTag_decorators, { kind: "method", name: "updateTag", static: false, private: false, access: { has: obj => "updateTag" in obj, get: obj => obj.updateTag }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _deleteTag_decorators, { kind: "method", name: "deleteTag", static: false, private: false, access: { has: obj => "deleteTag" in obj, get: obj => obj.deleteTag }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _sizes_decorators, { kind: "method", name: "sizes", static: false, private: false, access: { has: obj => "sizes" in obj, get: obj => obj.sizes }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _createSize_decorators, { kind: "method", name: "createSize", static: false, private: false, access: { has: obj => "createSize" in obj, get: obj => obj.createSize }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _updateSize_decorators, { kind: "method", name: "updateSize", static: false, private: false, access: { has: obj => "updateSize" in obj, get: obj => obj.updateSize }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _deleteSize_decorators, { kind: "method", name: "deleteSize", static: false, private: false, access: { has: obj => "deleteSize" in obj, get: obj => obj.deleteSize }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _colors_decorators, { kind: "method", name: "colors", static: false, private: false, access: { has: obj => "colors" in obj, get: obj => obj.colors }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _createColor_decorators, { kind: "method", name: "createColor", static: false, private: false, access: { has: obj => "createColor" in obj, get: obj => obj.createColor }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _updateColor_decorators, { kind: "method", name: "updateColor", static: false, private: false, access: { has: obj => "updateColor" in obj, get: obj => obj.updateColor }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _deleteColor_decorators, { kind: "method", name: "deleteColor", static: false, private: false, access: { has: obj => "deleteColor" in obj, get: obj => obj.deleteColor }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _statuses_decorators, { kind: "method", name: "statuses", static: false, private: false, access: { has: obj => "statuses" in obj, get: obj => obj.statuses }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductOptionController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        options = __runInitializers(this, _instanceExtraInitializers);
        constructor(options) {
            this.options = options;
        }
        tags() {
            return this.handle(() => this.options.tags());
        }
        createTag(body) {
            return this.handle(() => this.options.createTag(parseProductTagRequest(body)));
        }
        updateTag(englishTagName, body) {
            return this.handle(() => this.options.updateTag(parseProductTagName(englishTagName), parseProductTagRequest(body)));
        }
        async deleteTag(englishTagName) {
            await this.handle(() => this.options.deleteTag(parseProductTagName(englishTagName)));
        }
        sizes() {
            return this.handle(() => this.options.sizes());
        }
        createSize(body) {
            return this.handle(() => this.options.createSize(parseProductSizeRequest(body)));
        }
        updateSize(englishSizeName, body) {
            return this.handle(() => this.options.updateSize(parseProductSizeName(englishSizeName), parseProductSizeRequest(body)));
        }
        async deleteSize(englishSizeName) {
            await this.handle(() => this.options.deleteSize(parseProductSizeName(englishSizeName)));
        }
        colors() {
            return this.handle(() => this.options.colors());
        }
        createColor(body) {
            return this.handle(() => this.options.createColor(parseProductColorRequest(body)));
        }
        updateColor(englishColorName, body) {
            return this.handle(() => this.options.updateColor(parseProductColorName(englishColorName), parseProductColorRequest(body)));
        }
        async deleteColor(englishColorName) {
            await this.handle(() => this.options.deleteColor(parseProductColorName(englishColorName)));
        }
        statuses() {
            return this.options.statuses();
        }
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof ProductOptionError)
                    throw toProductOptionHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return ProductOptionController = _classThis;
})();
export { ProductOptionController };
