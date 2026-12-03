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
import { Controller, Delete, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiExtension, ApiHeader, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CustomerAccessGuard } from '../customer-authentication/customer-access.guard.js';
import { ApiSuccess } from '../http/api-response.js';
import { FavoriteMutationDto, FavoritePageDto, favoriteProductId, parseFavoriteListQuery, } from './favorite.dto.js';
import { FavoriteError, toFavoriteHttpException } from './favorite.errors.js';
let FavoriteController = (() => {
    let _classDecorators = [ApiTags('site / favorite'), ApiCookieAuth('customerAccess'), UseGuards(CustomerAccessGuard), Controller('favorite')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _list_decorators;
    let _add_decorators;
    let _remove_decorators;
    var FavoriteController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _list_decorators = [Get(), ApiExtension('x-api-response-kind', 'page'), ApiSuccess({
                    code: 'FAVORITES_FETCHED',
                    message: 'لیست علاقه‌مندی‌های شما با موفقیت دریافت شد.',
                    kind: 'page',
                    countProperty: 'totalItems',
                }), ApiOperation({ summary: 'Return a deterministic page of the current customer Active favorites' }), ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, example: 1 }), ApiQuery({ name: 'pageSize', required: false, type: Number, minimum: 1, maximum: 60, example: 24 }), ApiResponse({ status: 200, type: FavoritePageDto }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Customer authentication failure.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _add_decorators = [Post(':productId'), HttpCode(200), ApiSuccess({
                    code: 'FAVORITE_PRODUCT_ADDED',
                    message: 'محصول با موفقیت به لیست علاقه‌مندی‌های شما اضافه شد.',
                    kind: 'single',
                }), ApiOperation({ summary: 'Idempotently add one Active Product to the current customer favorites' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiHeader({ name: 'X-CSRF-Token', required: true, description: 'Current customer session CSRF credential.' }), ApiResponse({ status: 200, type: FavoriteMutationDto }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Customer authentication failure.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF_VALIDATION_FAILED.' }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _remove_decorators = [Delete(':productId'), HttpCode(200), ApiSuccess({
                    code: 'FAVORITE_PRODUCT_REMOVED',
                    message: 'محصول با موفقیت از لیست علاقه‌مندی‌های شما حذف شد.',
                    kind: 'single',
                }), ApiOperation({ summary: 'Idempotently remove one Product from the current customer favorites' }), ApiParam({ name: 'productId', format: 'uuid' }), ApiHeader({ name: 'X-CSRF-Token', required: true, description: 'Current customer session CSRF credential.' }), ApiResponse({ status: 200, type: FavoriteMutationDto }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Customer authentication failure.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF_VALIDATION_FAILED.' }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'Product identifier is not visible.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            __esDecorate(this, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: obj => "list" in obj, get: obj => obj.list }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _add_decorators, { kind: "method", name: "add", static: false, private: false, access: { has: obj => "add" in obj, get: obj => obj.add }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _remove_decorators, { kind: "method", name: "remove", static: false, private: false, access: { has: obj => "remove" in obj, get: obj => obj.remove }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            FavoriteController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        favorite = __runInitializers(this, _instanceExtraInitializers);
        constructor(favorite) {
            this.favorite = favorite;
        }
        list(authentication, query) {
            return this.handle(() => this.favorite.list(authentication.customer.id, parseFavoriteListQuery(query)));
        }
        add(authentication, productId) {
            return this.handle(() => this.favorite.add(authentication.customer.id, favoriteProductId(productId)));
        }
        remove(authentication, productId) {
            return this.handle(() => this.favorite.remove(authentication.customer.id, favoriteProductId(productId)));
        }
        // خطاهای دامنه را پایدار نگه می‌دارد و خطاهای ناشناخته را به پاسخ امن تبدیل می‌کند.
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof FavoriteError)
                    throw toFavoriteHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return FavoriteController = _classThis;
})();
export { FavoriteController };
