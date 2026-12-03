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
import { Controller, Delete, Get, HttpCode, HttpException, Injectable, Patch, Post, StreamableFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express/multer/interceptors/any-files.interceptor.js';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiHeader, ApiOperation, ApiParam, ApiProduces, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { catchError } from 'rxjs';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { ApiSuccess, RawApiResponse } from '../http/api-response.js';
import { BannerResponseDto, CreateBannerRequestDto, parseBannerId, parseCreateBannerRequest, parseUpdateBannerRequest, UpdateBannerRequestDto, } from './banner.dto.js';
import { BannerError, toBannerHttpException } from './banner.errors.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { ProductImageError, toProductImageHttpException } from './product-image.errors.js';
const CSRF_HEADER = {
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
    schema: { type: 'string' },
};
const NestBannerImageUploadInterceptor = AnyFilesInterceptor({
    limits: { fileSize: 1_048_576, files: 2, fields: 1, parts: 3 },
});
let BannerImageMultipartErrorInterceptor = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var BannerImageMultipartErrorInterceptor = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            BannerImageMultipartErrorInterceptor = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        upload = new NestBannerImageUploadInterceptor();
        // خطاهای transport آپلود را به پیام امن و فارسی قرارداد تصویر تبدیل می‌کند.
        async intercept(context, next) {
            try {
                const result = await this.upload.intercept(context, next);
                return result.pipe(catchError((error) => {
                    throwMultipartError(error);
                }));
            }
            catch (error) {
                throwMultipartError(error);
            }
        }
    };
    return BannerImageMultipartErrorInterceptor = _classThis;
})();
export { BannerImageMultipartErrorInterceptor };
let BannerController = (() => {
    let _classDecorators = [ApiTags('panel / banners'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog/banners')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _list_decorators;
    let _content_decorators;
    let _create_decorators;
    let _update_decorators;
    let _delete_decorators;
    var BannerController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _list_decorators = [Get(), ApiSuccess({ code: 'BANNERS_FETCHED', message: 'بنرها با موفقیت دریافت شدند.', kind: 'collection' }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return Homepage Banners for Admin management' }), ApiResponse({ status: 200, type: BannerResponseDto, isArray: true }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto })];
            _content_decorators = [Get(':bannerId/content'), RawApiResponse(), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return Banner image content for authorized Admins' }), ApiParam({ name: 'bannerId', format: 'uuid' }), ApiProduces('image/jpeg', 'image/png', 'image/webp'), ApiResponse({ status: 200, description: 'Validated immutable Banner image bytes.' }), ApiResponse({ status: 404, type: ApiErrorDto })];
            _create_decorators = [Post(), UseInterceptors(BannerImageMultipartErrorInterceptor), ApiConsumes('multipart/form-data'), ApiSuccess({ code: 'BANNER_CREATED', message: 'بنر با موفقیت ایجاد شد.', kind: 'single' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Create a Homepage Banner' }), ApiBody({ type: CreateBannerRequestDto }), ApiResponse({ status: 201, type: BannerResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 422, type: ApiErrorDto })];
            _update_decorators = [Patch(':bannerId'), UseInterceptors(BannerImageMultipartErrorInterceptor), ApiConsumes('multipart/form-data'), ApiSuccess({ code: 'BANNER_UPDATED', message: 'بنر با موفقیت ویرایش شد.', kind: 'single' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Replace a Homepage Banner image' }), ApiParam({ name: 'bannerId', format: 'uuid' }), ApiBody({ type: UpdateBannerRequestDto }), ApiResponse({ status: 200, type: BannerResponseDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 422, type: ApiErrorDto })];
            _delete_decorators = [Delete(':bannerId'), HttpCode(200), ApiSuccess({ code: 'BANNER_DELETED', message: 'بنر با موفقیت حذف شد.', kind: 'none' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Delete a Homepage Banner' }), ApiParam({ name: 'bannerId', format: 'uuid' }), ApiResponse({ status: 200, description: 'Banner deleted successfully.' }), ApiResponse({ status: 404, type: ApiErrorDto })];
            __esDecorate(this, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: obj => "list" in obj, get: obj => obj.list }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _content_decorators, { kind: "method", name: "content", static: false, private: false, access: { has: obj => "content" in obj, get: obj => obj.content }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: obj => "create" in obj, get: obj => obj.create }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: obj => "update" in obj, get: obj => obj.update }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _delete_decorators, { kind: "method", name: "delete", static: false, private: false, access: { has: obj => "delete" in obj, get: obj => obj.delete }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            BannerController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        banners = __runInitializers(this, _instanceExtraInitializers);
        constructor(banners) {
            this.banners = banners;
        }
        async list() {
            return this.handle(() => this.banners.list());
        }
        async content(bannerId, response) {
            const result = await this.handle(() => this.banners.content(parseBannerId(bannerId)));
            response.setHeader('Content-Type', mediaType(result.banner.mediaType));
            response.setHeader('Content-Length', result.banner.byteSize);
            response.setHeader('Cache-Control', 'private, max-age=300, no-transform');
            response.setHeader('X-Content-Type-Options', 'nosniff');
            return new StreamableFile(result.bytes);
        }
        async create(files, body) {
            return this.handle(() => this.banners.create(parseCreateBannerRequest(files, body)));
        }
        async update(bannerId, files, body) {
            return this.handle(() => this.banners.update(parseBannerId(bannerId), parseUpdateBannerRequest(files, body)));
        }
        async delete(bannerId) {
            await this.handle(() => this.banners.delete(parseBannerId(bannerId)));
        }
        // خطاهای شناخته‌شده را به envelope امن API نگاشت می‌کند.
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof BannerError)
                    throw toBannerHttpException(error);
                if (error instanceof ProductImageError)
                    throw toProductImageHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return BannerController = _classThis;
})();
export { BannerController };
let PublicBannerController = (() => {
    let _classDecorators = [ApiTags('site / banners'), Controller('catalog/banners')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _list_decorators;
    let _content_decorators;
    var PublicBannerController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _list_decorators = [Get(), ApiSuccess({ code: 'BANNERS_FETCHED', message: 'بنرها با موفقیت دریافت شدند.', kind: 'collection' }), ApiOperation({ summary: 'Return Homepage Banners for the public Storefront' }), ApiResponse({ status: 200, type: BannerResponseDto, isArray: true }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _content_decorators = [Get(':bannerId/content'), RawApiResponse(), ApiOperation({ summary: 'Return public Banner image content' }), ApiParam({ name: 'bannerId', format: 'uuid' }), ApiProduces('image/jpeg', 'image/png', 'image/webp'), ApiResponse({ status: 200, description: 'Validated immutable Banner image bytes.' }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'BANNER_NOT_FOUND.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            __esDecorate(this, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: obj => "list" in obj, get: obj => obj.list }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _content_decorators, { kind: "method", name: "content", static: false, private: false, access: { has: obj => "content" in obj, get: obj => obj.content }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            PublicBannerController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        banners = __runInitializers(this, _instanceExtraInitializers);
        constructor(banners) {
            this.banners = banners;
        }
        async list() {
            return this.handle(() => this.banners.list());
        }
        async content(bannerId, response) {
            const result = await this.handle(() => this.banners.content(parseBannerId(bannerId)));
            response.setHeader('Content-Type', mediaType(result.banner.mediaType));
            response.setHeader('Content-Length', result.banner.byteSize);
            response.setHeader('Cache-Control', 'public, max-age=300, no-transform');
            response.setHeader('X-Content-Type-Options', 'nosniff');
            return new StreamableFile(result.bytes);
        }
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof BannerError)
                    throw toBannerHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return PublicBannerController = _classThis;
})();
export { PublicBannerController };
function throwMultipartError(error) {
    const code = errorCode(error);
    if (code === 'LIMIT_FILE_SIZE' || httpStatus(error) === 413) {
        throw toProductImageHttpException(new ProductImageError('PRODUCT_IMAGE_TOO_LARGE'));
    }
    if (code?.startsWith('LIMIT_') === true || httpStatus(error) === 400) {
        throw toProductImageHttpException(new ProductImageError('VALIDATION_FAILED'));
    }
    throw error;
}
function mediaType(value) {
    if (value === 'JPEG')
        return 'image/jpeg';
    if (value === 'PNG')
        return 'image/png';
    return 'image/webp';
}
function errorCode(error) {
    return typeof error === 'object' && error !== null && 'code' in error
        ? String(error.code)
        : undefined;
}
function httpStatus(error) {
    return error instanceof HttpException ? error.getStatus() : undefined;
}
