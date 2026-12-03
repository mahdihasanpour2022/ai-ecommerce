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
import { Controller, Delete, Get, HttpCode, HttpException, Injectable, Post, Put, StreamableFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express/multer/interceptors/any-files.interceptor.js';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiHeader, ApiOperation, ApiParam, ApiProduces, ApiQuery, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { catchError } from 'rxjs';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { parseProductImageOrder, parseProductImageUpload, parseProductImageVersionQuery, ProductImageCollectionResponseDto, ProductImageMultipartRequestDto, ProductImageOrderRequestDto, } from './product-image.dto.js';
import { ProductImageError, toProductImageHttpException } from './product-image.errors.js';
import { parseCatalogUuid } from './product.dto.js';
import { ProductError } from './product.errors.js';
import { ApiSuccess, RawApiResponse } from '../http/api-response.js';
const CSRF_HEADER = {
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
    schema: { type: 'string' },
};
const NestProductImageUploadInterceptor = AnyFilesInterceptor({
    limits: { fileSize: 409_600, files: 2, fields: 2, parts: 4 },
});
let ProductImageMultipartErrorInterceptor = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductImageMultipartErrorInterceptor = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductImageMultipartErrorInterceptor = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        upload = new NestProductImageUploadInterceptor();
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
    return ProductImageMultipartErrorInterceptor = _classThis;
})();
export { ProductImageMultipartErrorInterceptor };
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
let AdminProductImageController = (() => {
    let _classDecorators = [ApiTags('panel / product-images'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _upload_decorators;
    let _reorder_decorators;
    let _replace_decorators;
    let _remove_decorators;
    let _content_decorators;
    var AdminProductImageController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _upload_decorators = [Post('products/:productId/images'), ApiSuccess({
                    code: 'PRODUCT_IMAGE_UPLOADED',
                    message: 'تصویر محصول با موفقیت افزوده شد.',
                    kind: 'single',
                }), CatalogPermission('product.media.manage'), UseInterceptors(ProductImageMultipartErrorInterceptor), ApiConsumes('multipart/form-data'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Validate and append one ready Product Image' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiBody({ type: ProductImageMultipartRequestDto }), ApiResponse({ status: 201, type: ProductImageCollectionResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 413, type: ApiErrorDto, description: 'PRODUCT_IMAGE_TOO_LARGE.' }), ApiResponse({ status: 415, type: ApiErrorDto, description: 'PRODUCT_IMAGE_TYPE_UNSUPPORTED.' }), ApiResponse({ status: 422, type: ApiErrorDto, description: 'Invalid content or dimensions.' }), ApiResponse({ status: 500, type: ApiErrorDto }), ApiResponse({
                    status: 503,
                    type: ApiErrorDto,
                    description: 'PRODUCT_IMAGE_STORAGE_UNAVAILABLE.',
                })];
            _reorder_decorators = [Put('products/:productId/images/order'), ApiSuccess({
                    code: 'PRODUCT_IMAGES_REORDERED',
                    message: 'ترتیب تصاویر با موفقیت ذخیره شد.',
                    kind: 'single',
                }), CatalogPermission('product.media.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Atomically replace the complete ready Product Image order' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiBody({ type: ProductImageOrderRequestDto }), ApiResponse({ status: 200, type: ProductImageCollectionResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto, description: 'Image order/lifecycle conflict.' }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _replace_decorators = [Post('product-images/:imageId/replacements'), ApiSuccess({
                    code: 'PRODUCT_IMAGE_REPLACED',
                    message: 'تصویر محصول با موفقیت جایگزین شد.',
                    kind: 'single',
                }), CatalogPermission('product.media.manage'), UseInterceptors(ProductImageMultipartErrorInterceptor), ApiConsumes('multipart/form-data'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Replace Image content with a new immutable Image identity' }), ApiParam({ name: 'imageId', format: 'uuid' }), ApiBody({ type: ProductImageMultipartRequestDto }), ApiResponse({ status: 201, type: ProductImageCollectionResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 413, type: ApiErrorDto }), ApiResponse({ status: 415, type: ApiErrorDto }), ApiResponse({ status: 422, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto }), ApiResponse({ status: 503, type: ApiErrorDto })];
            _remove_decorators = [Delete('product-images/:imageId'), HttpCode(200), ApiSuccess({
                    code: 'PRODUCT_IMAGE_DELETED',
                    message: 'تصویر محصول با موفقیت حذف شد.',
                    kind: 'none',
                }), CatalogPermission('product.media.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Remove an eligible ready Product Image and compact its order' }), ApiParam({ name: 'imageId', format: 'uuid' }), ApiQuery({ name: 'imageVersion', type: Number, minimum: 1, maximum: 2_147_483_647 }), ApiResponse({ status: 200 }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto }), ApiResponse({ status: 503, type: ApiErrorDto })];
            _content_decorators = [Get('product-images/:imageId/content'), RawApiResponse(), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return ready Product Image content for authorized Admins' }), ApiParam({ name: 'imageId', format: 'uuid' }), ApiProduces('image/webp', 'image/jpeg', 'image/png'), ApiResponse({ status: 200, schema: { type: 'string', format: 'binary' } }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto }), ApiResponse({ status: 503, type: ApiErrorDto })];
            __esDecorate(this, null, _upload_decorators, { kind: "method", name: "upload", static: false, private: false, access: { has: obj => "upload" in obj, get: obj => obj.upload }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _reorder_decorators, { kind: "method", name: "reorder", static: false, private: false, access: { has: obj => "reorder" in obj, get: obj => obj.reorder }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _replace_decorators, { kind: "method", name: "replace", static: false, private: false, access: { has: obj => "replace" in obj, get: obj => obj.replace }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _remove_decorators, { kind: "method", name: "remove", static: false, private: false, access: { has: obj => "remove" in obj, get: obj => obj.remove }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _content_decorators, { kind: "method", name: "content", static: false, private: false, access: { has: obj => "content" in obj, get: obj => obj.content }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            AdminProductImageController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        images = __runInitializers(this, _instanceExtraInitializers);
        constructor(images) {
            this.images = images;
        }
        upload(productId, files, body) {
            return this.handle(() => this.images.upload(parseCatalogUuid(productId, 'productId'), parseProductImageUpload(files, body)));
        }
        reorder(productId, body) {
            return this.handle(() => this.images.reorder(parseCatalogUuid(productId, 'productId'), parseProductImageOrder(body)));
        }
        replace(imageId, files, body) {
            return this.handle(() => this.images.replace(parseCatalogUuid(imageId, 'imageId'), parseProductImageUpload(files, body)));
        }
        async remove(imageId, query) {
            await this.handle(() => this.images.remove(parseCatalogUuid(imageId, 'imageId'), parseProductImageVersionQuery(query)));
        }
        content(imageId, response) {
            return this.contentResponse(imageId, response, false);
        }
        async contentResponse(imageId, response, publicOnly) {
            return this.handle(async () => {
                const result = await this.images.content(parseCatalogUuid(imageId, 'imageId'), publicOnly);
                response.setHeader('X-Content-Type-Options', 'nosniff');
                response.setHeader('Cache-Control', publicOnly ? 'public, max-age=31536000, immutable' : 'private, no-store');
                return streamable(result);
            });
        }
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof ProductImageError)
                    throw toProductImageHttpException(error);
                if (error instanceof ProductError && error.code === 'VALIDATION_FAILED') {
                    throw toProductImageHttpException(new ProductImageError('VALIDATION_FAILED'));
                }
                throw safeInternalHttpException();
            }
        }
    };
    return AdminProductImageController = _classThis;
})();
export { AdminProductImageController };
let PublicProductImageController = (() => {
    let _classDecorators = [ApiTags('site / product-images'), Controller('catalog/product-images')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _content_decorators;
    var PublicProductImageController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _content_decorators = [Get(':imageId/content'), RawApiResponse(), ApiOperation({ summary: 'Return immutable ready Image content for an Active Product' }), ApiParam({ name: 'imageId', format: 'uuid' }), ApiProduces('image/webp', 'image/jpeg', 'image/png'), ApiResponse({ status: 200, schema: { type: 'string', format: 'binary' } }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto }), ApiResponse({ status: 503, type: ApiErrorDto })];
            __esDecorate(this, null, _content_decorators, { kind: "method", name: "content", static: false, private: false, access: { has: obj => "content" in obj, get: obj => obj.content }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            PublicProductImageController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        images = __runInitializers(this, _instanceExtraInitializers);
        constructor(images) {
            this.images = images;
        }
        async content(imageId, response) {
            try {
                const result = await this.images.content(parseCatalogUuid(imageId, 'imageId'), true);
                response.setHeader('X-Content-Type-Options', 'nosniff');
                response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
                return streamable(result);
            }
            catch (error) {
                if (error instanceof ProductImageError)
                    throw toProductImageHttpException(error);
                if (error instanceof ProductError && error.code === 'VALIDATION_FAILED') {
                    throw toProductImageHttpException(new ProductImageError('VALIDATION_FAILED'));
                }
                throw safeInternalHttpException();
            }
        }
    };
    return PublicProductImageController = _classThis;
})();
export { PublicProductImageController };
function streamable(result) {
    const extension = result.content.mediaType === 'JPEG' ? 'jpg' : result.content.mediaType.toLowerCase();
    const type = result.content.mediaType === 'JPEG'
        ? 'image/jpeg'
        : result.content.mediaType === 'PNG'
            ? 'image/png'
            : 'image/webp';
    return new StreamableFile(result.bytes, {
        type,
        length: result.content.byteSize,
        disposition: `inline; filename="${result.content.id}.${extension}"`,
    });
}
function errorCode(error) {
    return typeof error === 'object' && error !== null && 'code' in error
        ? String(error.code)
        : undefined;
}
function httpStatus(error) {
    return error instanceof HttpException ? error.getStatus() : undefined;
}
