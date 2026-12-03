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
import { Controller, Delete, Get, HttpCode, Patch, Post, UseGuards, UseInterceptors, } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiConsumes, ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { CategoryResponseDto, CreateCategoryRequestDto, parseCategoryId, parseCreateCategoryRequest, parseUpdateCategoryRequest, UpdateCategoryRequestDto, } from './category.dto.js';
import { CategoryError, toCategoryHttpException } from './category.errors.js';
import { ApiSuccess } from '../http/api-response.js';
import { ProductImageMultipartErrorInterceptor } from './product-image.controller.js';
import { ProductImageError, toProductImageHttpException } from './product-image.errors.js';
const CSRF_HEADER = {
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
    schema: { type: 'string' },
};
let CategoryController = (() => {
    let _classDecorators = [ApiTags('panel / categories'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog/categories')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _list_decorators;
    let _create_decorators;
    let _update_decorators;
    let _delete_decorators;
    var CategoryController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _list_decorators = [Get(), ApiSuccess({
                    code: 'CATEGORIES_FETCHED',
                    message: 'دسته‌بندی‌ها با موفقیت دریافت شدند.',
                    kind: 'collection',
                }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return the complete bounded Category tree' }), ApiResponse({ status: 200, type: CategoryResponseDto, isArray: true }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _create_decorators = [Post(), UseInterceptors(ProductImageMultipartErrorInterceptor), ApiConsumes('multipart/form-data'), ApiSuccess({
                    code: 'CATEGORY_CREATED',
                    message: 'دسته‌بندی با موفقیت ایجاد شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Create a normalized Category' }), ApiBody({ type: CreateCategoryRequestDto }), ApiResponse({ status: 201, type: CategoryResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _update_decorators = [Patch(':categoryId'), UseInterceptors(ProductImageMultipartErrorInterceptor), ApiConsumes('multipart/form-data'), ApiSuccess({
                    code: 'CATEGORY_UPDATED',
                    message: 'دسته‌بندی با موفقیت ویرایش شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Rename or atomically move a Category subtree' }), ApiParam({ name: 'categoryId', format: 'uuid' }), ApiBody({ type: UpdateCategoryRequestDto }), ApiResponse({ status: 200, type: CategoryResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            _delete_decorators = [Delete(':categoryId'), HttpCode(200), ApiSuccess({ code: 'CATEGORY_DELETED', message: 'دسته‌بندی با موفقیت حذف شد.', kind: 'none' }), CatalogPermission('catalog.manage'), ApiHeader(CSRF_HEADER), ApiOperation({ summary: 'Delete an eligible empty leaf Category' }), ApiParam({ name: 'categoryId', format: 'uuid' }), ApiResponse({ status: 200, description: 'Category deleted successfully.' }), ApiResponse({ status: 400, type: ApiErrorDto }), ApiResponse({ status: 401, type: ApiErrorDto }), ApiResponse({ status: 403, type: ApiErrorDto }), ApiResponse({ status: 404, type: ApiErrorDto }), ApiResponse({ status: 409, type: ApiErrorDto }), ApiResponse({ status: 500, type: ApiErrorDto })];
            __esDecorate(this, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: obj => "list" in obj, get: obj => obj.list }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _create_decorators, { kind: "method", name: "create", static: false, private: false, access: { has: obj => "create" in obj, get: obj => obj.create }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: obj => "update" in obj, get: obj => obj.update }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _delete_decorators, { kind: "method", name: "delete", static: false, private: false, access: { has: obj => "delete" in obj, get: obj => obj.delete }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CategoryController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        categories = __runInitializers(this, _instanceExtraInitializers);
        constructor(categories) {
            this.categories = categories;
        }
        async list() {
            return this.handle(() => this.categories.list());
        }
        async create(files, body) {
            return this.handle(() => this.categories.create(parseCreateCategoryRequest(body, files)));
        }
        async update(categoryId, files, body) {
            return this.handle(() => this.categories.update(parseCategoryId(categoryId), parseUpdateCategoryRequest(body, files)));
        }
        async delete(categoryId) {
            await this.handle(() => this.categories.delete(parseCategoryId(categoryId)));
        }
        async handle(work) {
            try {
                return await work();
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
    return CategoryController = _classThis;
})();
export { CategoryController };
