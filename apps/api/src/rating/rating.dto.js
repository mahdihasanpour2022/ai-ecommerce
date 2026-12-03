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
import { RatingError } from './rating.errors.js';
const CANONICAL_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
let SubmitRatingRequestDto = (() => {
    let _score_decorators;
    let _score_initializers = [];
    let _score_extraInitializers = [];
    return class SubmitRatingRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _score_decorators = [ApiProperty({
                    type: 'integer',
                    description: 'Whole-number Customer score from one through five.',
                    minimum: 1,
                    maximum: 5,
                    example: 5,
                })];
            __esDecorate(null, null, _score_decorators, { kind: "field", name: "score", static: false, private: false, access: { has: obj => "score" in obj, get: obj => obj.score, set: (obj, value) => { obj.score = value; } }, metadata: _metadata }, _score_initializers, _score_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        score = __runInitializers(this, _score_initializers, void 0);
        constructor() {
            __runInitializers(this, _score_extraInitializers);
        }
    };
})();
export { SubmitRatingRequestDto };
let RatingMutationDto = (() => {
    let _productId_decorators;
    let _productId_initializers = [];
    let _productId_extraInitializers = [];
    let _score_decorators;
    let _score_initializers = [];
    let _score_extraInitializers = [];
    return class RatingMutationDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _productId_decorators = [ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })];
            _score_decorators = [ApiProperty({
                    type: 'integer',
                    description: 'Persisted score after the atomic create or update.',
                    minimum: 1,
                    maximum: 5,
                    example: 5,
                })];
            __esDecorate(null, null, _productId_decorators, { kind: "field", name: "productId", static: false, private: false, access: { has: obj => "productId" in obj, get: obj => obj.productId, set: (obj, value) => { obj.productId = value; } }, metadata: _metadata }, _productId_initializers, _productId_extraInitializers);
            __esDecorate(null, null, _score_decorators, { kind: "field", name: "score", static: false, private: false, access: { has: obj => "score" in obj, get: obj => obj.score, set: (obj, value) => { obj.score = value; } }, metadata: _metadata }, _score_initializers, _score_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        productId = __runInitializers(this, _productId_initializers, void 0);
        score = (__runInitializers(this, _productId_extraInitializers), __runInitializers(this, _score_initializers, void 0));
        constructor() {
            __runInitializers(this, _score_extraInitializers);
        }
    };
})();
export { RatingMutationDto };
let RatingEligibilityDto = (() => {
    let _canRate_decorators;
    let _canRate_initializers = [];
    let _canRate_extraInitializers = [];
    let _myRate_decorators;
    let _myRate_initializers = [];
    let _myRate_extraInitializers = [];
    let _canReview_decorators;
    let _canReview_initializers = [];
    let _canReview_extraInitializers = [];
    let _myReview_decorators;
    let _myReview_initializers = [];
    let _myReview_extraInitializers = [];
    return class RatingEligibilityDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _canRate_decorators = [ApiProperty({
                    type: Boolean,
                    description: 'Whether current retained Order history permits this Customer to rate the Product.',
                    example: true,
                })];
            _myRate_decorators = [ApiProperty({
                    type: 'integer',
                    description: 'Current Customer score, or null when no rating has been persisted.',
                    minimum: 1,
                    maximum: 5,
                    nullable: true,
                    example: 4,
                })];
            _canReview_decorators = [ApiProperty({
                    type: Boolean,
                    description: 'Whether current retained Order history permits this Customer to review the Product.',
                    example: true,
                })];
            _myReview_decorators = [ApiProperty({
                    type: String,
                    description: 'Current Customer plain-text review, or null when no review has been persisted.',
                    maxLength: 200,
                    nullable: true,
                    example: 'کیفیت پارچه و دوخت محصول بسیار خوب بود.',
                })];
            __esDecorate(null, null, _canRate_decorators, { kind: "field", name: "canRate", static: false, private: false, access: { has: obj => "canRate" in obj, get: obj => obj.canRate, set: (obj, value) => { obj.canRate = value; } }, metadata: _metadata }, _canRate_initializers, _canRate_extraInitializers);
            __esDecorate(null, null, _myRate_decorators, { kind: "field", name: "myRate", static: false, private: false, access: { has: obj => "myRate" in obj, get: obj => obj.myRate, set: (obj, value) => { obj.myRate = value; } }, metadata: _metadata }, _myRate_initializers, _myRate_extraInitializers);
            __esDecorate(null, null, _canReview_decorators, { kind: "field", name: "canReview", static: false, private: false, access: { has: obj => "canReview" in obj, get: obj => obj.canReview, set: (obj, value) => { obj.canReview = value; } }, metadata: _metadata }, _canReview_initializers, _canReview_extraInitializers);
            __esDecorate(null, null, _myReview_decorators, { kind: "field", name: "myReview", static: false, private: false, access: { has: obj => "myReview" in obj, get: obj => obj.myReview, set: (obj, value) => { obj.myReview = value; } }, metadata: _metadata }, _myReview_initializers, _myReview_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        canRate = __runInitializers(this, _canRate_initializers, void 0);
        myRate = (__runInitializers(this, _canRate_extraInitializers), __runInitializers(this, _myRate_initializers, void 0));
        canReview = (__runInitializers(this, _myRate_extraInitializers), __runInitializers(this, _canReview_initializers, void 0));
        myReview = (__runInitializers(this, _canReview_extraInitializers), __runInitializers(this, _myReview_initializers, void 0));
        constructor() {
            __runInitializers(this, _myReview_extraInitializers);
        }
    };
})();
export { RatingEligibilityDto };
// شناسهٔ محصول را پیش از رسیدن به لایهٔ داده به UUID استاندارد محدود می‌کند.
export function parseRatingProductId(value) {
    if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) {
        throw new RatingError('VALIDATION_FAILED', ['productId']);
    }
    return value;
}
// بدنه را فقط با یک امتیاز صحیح در بازهٔ مجاز به ورودی دامنه تبدیل می‌کند.
export function parseSubmitRatingRequest(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object')
        fail(['score']);
    const record = body;
    if (Object.keys(record).length !== 1 ||
        !('score' in record) ||
        !Number.isInteger(record.score) ||
        record.score < 1 ||
        record.score > 5) {
        fail(['score']);
    }
    return { score: record.score };
}
function fail(details) {
    throw new RatingError('VALIDATION_FAILED', details);
}
