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
import { PublicProductSummaryDto } from '../catalog/public-catalog.dto.js';
import { FavoriteError } from './favorite.errors.js';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const MAX_DATABASE_INTEGER = 2_147_483_647;
let FavoritePageDto = (() => {
    let _items_decorators;
    let _items_initializers = [];
    let _items_extraInitializers = [];
    let _page_decorators;
    let _page_initializers = [];
    let _page_extraInitializers = [];
    let _pageSize_decorators;
    let _pageSize_initializers = [];
    let _pageSize_extraInitializers = [];
    let _totalItems_decorators;
    let _totalItems_initializers = [];
    let _totalItems_extraInitializers = [];
    let _totalPages_decorators;
    let _totalPages_initializers = [];
    let _totalPages_extraInitializers = [];
    return class FavoritePageDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _items_decorators = [ApiProperty({ type: () => PublicProductSummaryDto, isArray: true })];
            _page_decorators = [ApiProperty({ minimum: 1 })];
            _pageSize_decorators = [ApiProperty({ minimum: 1, maximum: 60, default: 24 })];
            _totalItems_decorators = [ApiProperty({ minimum: 0 })];
            _totalPages_decorators = [ApiProperty({ minimum: 0 })];
            __esDecorate(null, null, _items_decorators, { kind: "field", name: "items", static: false, private: false, access: { has: obj => "items" in obj, get: obj => obj.items, set: (obj, value) => { obj.items = value; } }, metadata: _metadata }, _items_initializers, _items_extraInitializers);
            __esDecorate(null, null, _page_decorators, { kind: "field", name: "page", static: false, private: false, access: { has: obj => "page" in obj, get: obj => obj.page, set: (obj, value) => { obj.page = value; } }, metadata: _metadata }, _page_initializers, _page_extraInitializers);
            __esDecorate(null, null, _pageSize_decorators, { kind: "field", name: "pageSize", static: false, private: false, access: { has: obj => "pageSize" in obj, get: obj => obj.pageSize, set: (obj, value) => { obj.pageSize = value; } }, metadata: _metadata }, _pageSize_initializers, _pageSize_extraInitializers);
            __esDecorate(null, null, _totalItems_decorators, { kind: "field", name: "totalItems", static: false, private: false, access: { has: obj => "totalItems" in obj, get: obj => obj.totalItems, set: (obj, value) => { obj.totalItems = value; } }, metadata: _metadata }, _totalItems_initializers, _totalItems_extraInitializers);
            __esDecorate(null, null, _totalPages_decorators, { kind: "field", name: "totalPages", static: false, private: false, access: { has: obj => "totalPages" in obj, get: obj => obj.totalPages, set: (obj, value) => { obj.totalPages = value; } }, metadata: _metadata }, _totalPages_initializers, _totalPages_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        items = __runInitializers(this, _items_initializers, void 0);
        page = (__runInitializers(this, _items_extraInitializers), __runInitializers(this, _page_initializers, void 0));
        pageSize = (__runInitializers(this, _page_extraInitializers), __runInitializers(this, _pageSize_initializers, void 0));
        totalItems = (__runInitializers(this, _pageSize_extraInitializers), __runInitializers(this, _totalItems_initializers, void 0));
        totalPages = (__runInitializers(this, _totalItems_extraInitializers), __runInitializers(this, _totalPages_initializers, void 0));
        constructor() {
            __runInitializers(this, _totalPages_extraInitializers);
        }
    };
})();
export { FavoritePageDto };
let FavoriteMutationDto = (() => {
    let _productId_decorators;
    let _productId_initializers = [];
    let _productId_extraInitializers = [];
    let _isFavorite_decorators;
    let _isFavorite_initializers = [];
    let _isFavorite_extraInitializers = [];
    return class FavoriteMutationDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _productId_decorators = [ApiProperty({ format: 'uuid' })];
            _isFavorite_decorators = [ApiProperty()];
            __esDecorate(null, null, _productId_decorators, { kind: "field", name: "productId", static: false, private: false, access: { has: obj => "productId" in obj, get: obj => obj.productId, set: (obj, value) => { obj.productId = value; } }, metadata: _metadata }, _productId_initializers, _productId_extraInitializers);
            __esDecorate(null, null, _isFavorite_decorators, { kind: "field", name: "isFavorite", static: false, private: false, access: { has: obj => "isFavorite" in obj, get: obj => obj.isFavorite, set: (obj, value) => { obj.isFavorite = value; } }, metadata: _metadata }, _isFavorite_initializers, _isFavorite_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        productId = __runInitializers(this, _productId_initializers, void 0);
        isFavorite = (__runInitializers(this, _productId_extraInitializers), __runInitializers(this, _isFavorite_initializers, void 0));
        constructor() {
            __runInitializers(this, _isFavorite_extraInitializers);
        }
    };
})();
export { FavoriteMutationDto };
// query صفحه‌بندی را به دو عدد محدود و بدون کلید ناشناخته تبدیل می‌کند.
export function parseFavoriteListQuery(query) {
    if (query === null || Array.isArray(query) || typeof query !== 'object')
        fail();
    const record = query;
    if (!Object.keys(record).every((key) => key === 'page' || key === 'pageSize'))
        fail();
    const page = positiveInteger(record.page, 1);
    const pageSize = positiveInteger(record.pageSize, 24, 60);
    if ((page - 1) * pageSize > MAX_DATABASE_INTEGER)
        fail(['page']);
    return { page, pageSize };
}
// شناسه مسیر را پیش از رسیدن به Prisma به UUID معتبر محدود می‌کند.
export function favoriteProductId(value) {
    if (typeof value !== 'string' || !UUID_PATTERN.test(value))
        fail();
    return value;
}
function positiveInteger(value, fallback, maximum) {
    if (value === undefined)
        return fallback;
    if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value))
        fail();
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || (maximum !== undefined && parsed > maximum))
        fail();
    return parsed;
}
function fail(details = []) {
    throw new FavoriteError('VALIDATION_FAILED', details);
}
