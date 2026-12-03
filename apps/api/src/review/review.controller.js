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
import { Controller, Get, Header, HttpCode, Post, UseGuards, } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiExtension, ApiHeader, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CustomerAccessGuard } from '../customer-authentication/customer-access.guard.js';
import { ApiSuccess } from '../http/api-response.js';
import { parseReviewListQuery, parseReviewProductId, parseSubmitReviewRequest, PublicProductReviewListResponseDto, REVIEW_LIST_DEFAULT_PAGE_SIZE, REVIEW_LIST_MAX_PAGE_SIZE, ReviewMutationDto, SubmitReviewRequestDto, } from './review.dto.js';
import { ReviewError, toReviewHttpException } from './review.errors.js';
let ReviewController = (() => {
    let _classDecorators = [ApiTags('site / review'), Controller('review')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _list_decorators;
    let _submit_decorators;
    var ReviewController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _list_decorators = [Get(':productId'), Header('Cache-Control', 'no-store'), ApiExtension('x-api-response-kind', 'page'), ApiSuccess({
                    code: 'PRODUCT_REVIEWS_FETCHED',
                    message: 'دیدگاه‌های محصول با موفقیت دریافت شدند.',
                    kind: 'page',
                    countProperty: 'totalItems',
                }), ApiOperation({
                    summary: 'Return a deterministic public page of Product reviews',
                    description: 'Returns newest reviews first and includes only the reviewer display name, review text, creation time, and optional rating for the same Product.',
                }), ApiParam({
                    name: 'productId',
                    format: 'uuid',
                    example: '11111111-1111-4111-8111-111111111111',
                }), ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, example: 1 }), ApiQuery({
                    name: 'pageSize',
                    required: false,
                    type: Number,
                    minimum: 1,
                    maximum: REVIEW_LIST_MAX_PAGE_SIZE,
                    example: REVIEW_LIST_DEFAULT_PAGE_SIZE,
                }), ApiResponse({
                    status: 200,
                    type: PublicProductReviewListResponseDto,
                    headers: {
                        'Cache-Control': {
                            description: 'Public reviews change immediately after submission and are not HTTP-cached.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' }), ApiResponse({
                    status: 500,
                    type: ApiErrorDto,
                    description: 'INTERNAL_SERVER_ERROR: safe internal failure.',
                })];
            _submit_decorators = [Post(':productId'), ApiCookieAuth('customerAccess'), UseGuards(CustomerAccessGuard), HttpCode(201), ApiSuccess({
                    code: 'PRODUCT_REVIEW_SUBMITTED',
                    message: 'دیدگاه شما با موفقیت ثبت شد.',
                    kind: 'single',
                }), ApiOperation({
                    summary: 'Create the current verified purchaser review for a Product',
                    description: 'Rechecks retained purchase eligibility at write time and creates one immediately published Customer/Product review.',
                }), ApiParam({
                    name: 'productId',
                    format: 'uuid',
                    example: '11111111-1111-4111-8111-111111111111',
                }), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current Customer session CSRF credential read from the readable CSRF cookie.',
                    schema: { type: 'string' },
                }), ApiBody({ type: SubmitReviewRequestDto }), ApiResponse({
                    status: 201,
                    type: ReviewMutationDto,
                    description: 'PRODUCT_REVIEW_SUBMITTED.',
                    headers: {
                        'Cache-Control': {
                            description: 'Customer-specific responses are never stored.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({
                    status: 400,
                    type: ApiErrorDto,
                    description: 'VALIDATION_FAILED: invalid Product UUID or review text.',
                }), ApiResponse({
                    status: 401,
                    type: ApiErrorDto,
                    description: 'AUTHENTICATION_REQUIRED, INVALID_ACCESS_TOKEN, ACCESS_TOKEN_EXPIRED, or CUSTOMER_ACCOUNT_DISABLED.',
                }), ApiResponse({
                    status: 403,
                    type: ApiErrorDto,
                    description: 'CSRF_VALIDATION_FAILED or PRODUCT_NOT_PURCHASED.',
                }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' }), ApiResponse({ status: 409, type: ApiErrorDto, description: 'REVIEW_ALREADY_EXISTS.' }), ApiResponse({
                    status: 500,
                    type: ApiErrorDto,
                    description: 'INTERNAL_SERVER_ERROR: safe internal failure.',
                })];
            __esDecorate(this, null, _list_decorators, { kind: "method", name: "list", static: false, private: false, access: { has: obj => "list" in obj, get: obj => obj.list }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _submit_decorators, { kind: "method", name: "submit", static: false, private: false, access: { has: obj => "submit" in obj, get: obj => obj.submit }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ReviewController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        review = __runInitializers(this, _instanceExtraInitializers);
        reviewQuery;
        constructor(review, reviewQuery) {
            this.review = review;
            this.reviewQuery = reviewQuery;
        }
        list(productId, query) {
            return this.handle(() => this.reviewQuery.publicPage(parseReviewProductId(productId), parseReviewListQuery(query)));
        }
        submit(authentication, productId, body) {
            return this.handle(() => this.review.submit(authentication.customer.id, parseReviewProductId(productId), parseSubmitReviewRequest(body)));
        }
        // خطاهای شناخته‌شده را پایدار نگه می‌دارد و جزئیات خطاهای ناشناخته را افشا نمی‌کند.
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof ReviewError)
                    throw toReviewHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return ReviewController = _classThis;
})();
export { ReviewController };
