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
import { validatePlainText } from '@e-commerce/plain-text-security';
import { ApiProperty } from '@nestjs/swagger';
import { ReviewError } from './review.errors.js';
export const REVIEW_TEXT_MAX_LENGTH = 200;
export const PRODUCT_DETAIL_REVIEW_PAGE_SIZE = 5;
export const REVIEW_LIST_DEFAULT_PAGE_SIZE = 10;
export const REVIEW_LIST_MAX_PAGE_SIZE = 50;
const MAX_DATABASE_INTEGER = 2_147_483_647;
const CANONICAL_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
let SubmitReviewRequestDto = (() => {
    let _text_decorators;
    let _text_initializers = [];
    let _text_extraInitializers = [];
    return class SubmitReviewRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _text_decorators = [ApiProperty({
                    type: String,
                    description: 'Trimmed plain-text Product review without executable markup or control characters.',
                    minLength: 1,
                    maxLength: REVIEW_TEXT_MAX_LENGTH,
                    example: 'کیفیت پارچه و دوخت محصول بسیار خوب بود.',
                })];
            __esDecorate(null, null, _text_decorators, { kind: "field", name: "text", static: false, private: false, access: { has: obj => "text" in obj, get: obj => obj.text, set: (obj, value) => { obj.text = value; } }, metadata: _metadata }, _text_initializers, _text_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        text = __runInitializers(this, _text_initializers, void 0);
        constructor() {
            __runInitializers(this, _text_extraInitializers);
        }
    };
})();
export { SubmitReviewRequestDto };
let ReviewMutationDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _isPublished_decorators;
    let _isPublished_initializers = [];
    let _isPublished_extraInitializers = [];
    return class ReviewMutationDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })];
            _isPublished_decorators = [ApiProperty({
                    type: Boolean,
                    description: 'Whether the persisted review is immediately available for publication.',
                    example: true,
                })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _isPublished_decorators, { kind: "field", name: "isPublished", static: false, private: false, access: { has: obj => "isPublished" in obj, get: obj => obj.isPublished, set: (obj, value) => { obj.isPublished = value; } }, metadata: _metadata }, _isPublished_initializers, _isPublished_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        isPublished = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _isPublished_initializers, void 0));
        constructor() {
            __runInitializers(this, _isPublished_extraInitializers);
        }
    };
})();
export { ReviewMutationDto };
let PublicProductReviewDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _firstName_decorators;
    let _firstName_initializers = [];
    let _firstName_extraInitializers = [];
    let _lastName_decorators;
    let _lastName_initializers = [];
    let _lastName_extraInitializers = [];
    let _text_decorators;
    let _text_initializers = [];
    let _text_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _rating_decorators;
    let _rating_initializers = [];
    let _rating_extraInitializers = [];
    return class PublicProductReviewDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })];
            _firstName_decorators = [ApiProperty({ type: String, maxLength: 50, example: 'علی' })];
            _lastName_decorators = [ApiProperty({ type: String, maxLength: 50, example: 'احمدی' })];
            _text_decorators = [ApiProperty({ type: String, minLength: 1, maxLength: REVIEW_TEXT_MAX_LENGTH })];
            _createdAt_decorators = [ApiProperty({ type: String, format: 'date-time', example: '2026-12-02T10:30:00.000Z' })];
            _rating_decorators = [ApiProperty({ type: Number, minimum: 1, maximum: 5, nullable: true, example: 4 })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _firstName_decorators, { kind: "field", name: "firstName", static: false, private: false, access: { has: obj => "firstName" in obj, get: obj => obj.firstName, set: (obj, value) => { obj.firstName = value; } }, metadata: _metadata }, _firstName_initializers, _firstName_extraInitializers);
            __esDecorate(null, null, _lastName_decorators, { kind: "field", name: "lastName", static: false, private: false, access: { has: obj => "lastName" in obj, get: obj => obj.lastName, set: (obj, value) => { obj.lastName = value; } }, metadata: _metadata }, _lastName_initializers, _lastName_extraInitializers);
            __esDecorate(null, null, _text_decorators, { kind: "field", name: "text", static: false, private: false, access: { has: obj => "text" in obj, get: obj => obj.text, set: (obj, value) => { obj.text = value; } }, metadata: _metadata }, _text_initializers, _text_extraInitializers);
            __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
            __esDecorate(null, null, _rating_decorators, { kind: "field", name: "rating", static: false, private: false, access: { has: obj => "rating" in obj, get: obj => obj.rating, set: (obj, value) => { obj.rating = value; } }, metadata: _metadata }, _rating_initializers, _rating_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        firstName = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _firstName_initializers, void 0));
        lastName = (__runInitializers(this, _firstName_extraInitializers), __runInitializers(this, _lastName_initializers, void 0));
        text = (__runInitializers(this, _lastName_extraInitializers), __runInitializers(this, _text_initializers, void 0));
        createdAt = (__runInitializers(this, _text_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
        rating = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _rating_initializers, void 0));
        constructor() {
            __runInitializers(this, _rating_extraInitializers);
        }
    };
})();
export { PublicProductReviewDto };
let PublicProductReviewListResponseDto = (() => {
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
    return class PublicProductReviewListResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _items_decorators = [ApiProperty({ type: () => PublicProductReviewDto, isArray: true })];
            _page_decorators = [ApiProperty({ minimum: 1 })];
            _pageSize_decorators = [ApiProperty({
                    minimum: 1,
                    maximum: REVIEW_LIST_MAX_PAGE_SIZE,
                    default: REVIEW_LIST_DEFAULT_PAGE_SIZE,
                })];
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
export { PublicProductReviewListResponseDto };
// شناسه محصول را پیش از ورود به لایه دامنه به UUID استاندارد محدود می‌کند.
export function parseReviewProductId(value) {
    if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) {
        throw new ReviewError('VALIDATION_FAILED', ['productId']);
    }
    return value;
}
export function parseReviewListQuery(query) {
    if (query === null || Array.isArray(query) || typeof query !== 'object')
        fail(['query']);
    const record = query;
    if (!Object.keys(record).every((key) => key === 'page' || key === 'pageSize'))
        fail(['query']);
    const page = positiveInteger(record.page, 1, MAX_DATABASE_INTEGER, 'page');
    const pageSize = positiveInteger(record.pageSize, REVIEW_LIST_DEFAULT_PAGE_SIZE, REVIEW_LIST_MAX_PAGE_SIZE, 'pageSize');
    if ((page - 1) * pageSize > MAX_DATABASE_INTEGER)
        fail(['page']);
    return { page, pageSize };
}
// متن دیدگاه را با مرز امنیتی مشترک normalize می‌کند و فقط بدنه دقیق قرارداد را می‌پذیرد.
export function parseSubmitReviewRequest(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object')
        fail(['text']);
    const record = body;
    if (Object.keys(record).length !== 1 || !('text' in record) || typeof record.text !== 'string') {
        fail(['text']);
    }
    const result = validatePlainText(record.text);
    if (!result.valid ||
        Array.from(result.value).length < 1 ||
        Array.from(result.value).length > REVIEW_TEXT_MAX_LENGTH) {
        fail(['text']);
    }
    return { text: result.value };
}
function fail(details) {
    throw new ReviewError('VALIDATION_FAILED', details);
}
function positiveInteger(value, fallback, maximum, field) {
    if (value === undefined)
        return fallback;
    if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value))
        fail([field]);
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed > maximum)
        fail([field]);
    return parsed;
}
