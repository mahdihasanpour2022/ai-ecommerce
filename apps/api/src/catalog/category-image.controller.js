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
import { Controller, Get, StreamableFile, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiParam, ApiProduces, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { RawApiResponse } from '../http/api-response.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { parseCategoryId } from './category.dto.js';
import { CategoryError, toCategoryHttpException } from './category.errors.js';
import { ProductImageError, toProductImageHttpException } from './product-image.errors.js';
let CategoryImageController = (() => {
    let _classDecorators = [ApiTags('panel / category-images'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog/category-images')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _content_decorators;
    var CategoryImageController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _content_decorators = [Get(':imageId/content'), RawApiResponse(), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return Category Image content for authorized Admins' }), ApiParam({ name: 'imageId', format: 'uuid' }), ApiProduces('image/jpeg', 'image/png', 'image/webp'), ApiResponse({ status: 200, description: 'Validated immutable Category Image bytes.' }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto })];
            __esDecorate(this, null, _content_decorators, { kind: "method", name: "content", static: false, private: false, access: { has: obj => "content" in obj, get: obj => obj.content }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CategoryImageController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        categories = __runInitializers(this, _instanceExtraInitializers);
        constructor(categories) {
            this.categories = categories;
        }
        async content(imageId, response) {
            try {
                const result = await this.categories.content(parseCategoryId(imageId));
                response.setHeader('Content-Type', mediaType(result.image.mediaType));
                response.setHeader('Content-Length', result.image.byteSize);
                response.setHeader('Cache-Control', 'private, max-age=300, no-transform');
                response.setHeader('X-Content-Type-Options', 'nosniff');
                return new StreamableFile(result.bytes);
            }
            catch (error) {
                if (error instanceof CategoryError)
                    throw toCategoryHttpException(error);
                if (error instanceof ProductImageError)
                    throw toProductImageHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return CategoryImageController = _classThis;
})();
export { CategoryImageController };
let PublicCategoryImageController = (() => {
    let _classDecorators = [ApiTags('site / category-images'), Controller('catalog/category-images')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _content_decorators;
    var PublicCategoryImageController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _content_decorators = [Get(':imageId/content'), RawApiResponse(), ApiOperation({ summary: 'Return immutable public Category Image content' }), ApiParam({ name: 'imageId', format: 'uuid' }), ApiProduces('image/jpeg', 'image/png', 'image/webp'), ApiResponse({ status: 200, description: 'Validated immutable Category Image bytes.' }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            __esDecorate(this, null, _content_decorators, { kind: "method", name: "content", static: false, private: false, access: { has: obj => "content" in obj, get: obj => obj.content }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            PublicCategoryImageController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        categories = __runInitializers(this, _instanceExtraInitializers);
        constructor(categories) {
            this.categories = categories;
        }
        async content(imageId, response) {
            try {
                const result = await this.categories.content(parseCategoryId(imageId));
                response.setHeader('Content-Type', mediaType(result.image.mediaType));
                response.setHeader('Content-Length', result.image.byteSize);
                response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
                response.setHeader('X-Content-Type-Options', 'nosniff');
                return new StreamableFile(result.bytes);
            }
            catch (error) {
                if (error instanceof CategoryError)
                    throw toCategoryHttpException(error);
                if (error instanceof ProductImageError)
                    throw toProductImageHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return PublicCategoryImageController = _classThis;
})();
export { PublicCategoryImageController };
function mediaType(value) {
    if (value === 'JPEG')
        return 'image/jpeg';
    if (value === 'PNG')
        return 'image/png';
    return 'image/webp';
}
