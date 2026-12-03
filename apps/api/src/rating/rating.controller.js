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
import { Controller, Get, HttpCode, Put, UseGuards } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CustomerAccessGuard } from '../customer-authentication/customer-access.guard.js';
import { ApiSuccess } from '../http/api-response.js';
import { RatingEligibilityDto, RatingMutationDto, SubmitRatingRequestDto, parseRatingProductId, parseSubmitRatingRequest, } from './rating.dto.js';
import { RatingError, toRatingHttpException } from './rating.errors.js';
let RatingController = (() => {
    let _classDecorators = [ApiTags('site / rating'), ApiCookieAuth('customerAccess'), UseGuards(CustomerAccessGuard), Controller('rating')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _eligibility_decorators;
    let _submit_decorators;
    var RatingController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _eligibility_decorators = [Get(':productId/eligibility'), ApiSuccess({
                    code: 'PRODUCT_RATING_ELIGIBILITY_FETCHED',
                    message: 'وضعیت امتیازدهی شما با موفقیت دریافت شد.',
                    kind: 'single',
                }), ApiOperation({
                    summary: 'Return rating and review eligibility for the authenticated Customer',
                    description: 'Computes canRate and canReview from one authoritative retained-purchase decision and returns only the current Customer rating and review. This private response must not be cached as public Product data.',
                }), ApiParam({
                    name: 'productId',
                    format: 'uuid',
                    example: '11111111-1111-4111-8111-111111111111',
                }), ApiResponse({
                    status: 200,
                    type: RatingEligibilityDto,
                    description: 'PRODUCT_RATING_ELIGIBILITY_FETCHED.',
                    headers: {
                        'Cache-Control': {
                            description: 'Customer-specific responses are never stored.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({
                    status: 400,
                    type: ApiErrorDto,
                    description: 'VALIDATION_FAILED: invalid Product UUID.',
                }), ApiResponse({
                    status: 401,
                    type: ApiErrorDto,
                    description: 'AUTHENTICATION_REQUIRED, INVALID_ACCESS_TOKEN, ACCESS_TOKEN_EXPIRED, or CUSTOMER_ACCOUNT_DISABLED.',
                }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' }), ApiResponse({
                    status: 500,
                    type: ApiErrorDto,
                    description: 'INTERNAL_SERVER_ERROR: safe internal failure.',
                })];
            _submit_decorators = [Put(':productId'), HttpCode(200), ApiSuccess({
                    code: 'PRODUCT_RATING_SAVED',
                    message: 'امتیاز شما با موفقیت ثبت شد.',
                    kind: 'single',
                }), ApiOperation({
                    summary: 'Create or update the current verified purchaser rating for a Product',
                    description: 'Rechecks retained purchase eligibility at write time and atomically upserts the one Customer/Product rating.',
                }), ApiParam({
                    name: 'productId',
                    format: 'uuid',
                    example: '11111111-1111-4111-8111-111111111111',
                }), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current Customer session CSRF credential read from the readable CSRF cookie.',
                    schema: { type: 'string' },
                }), ApiBody({ type: SubmitRatingRequestDto }), ApiResponse({
                    status: 200,
                    type: RatingMutationDto,
                    description: 'PRODUCT_RATING_SAVED.',
                    headers: {
                        'Cache-Control': {
                            description: 'Customer-specific responses are never stored.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({
                    status: 400,
                    type: ApiErrorDto,
                    description: 'VALIDATION_FAILED: invalid Product UUID or non-integer score outside 1 through 5.',
                }), ApiResponse({
                    status: 401,
                    type: ApiErrorDto,
                    description: 'AUTHENTICATION_REQUIRED, INVALID_ACCESS_TOKEN, ACCESS_TOKEN_EXPIRED, or CUSTOMER_ACCOUNT_DISABLED.',
                }), ApiResponse({
                    status: 403,
                    type: ApiErrorDto,
                    description: 'CSRF_VALIDATION_FAILED or PRODUCT_NOT_PURCHASED.',
                }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' }), ApiResponse({
                    status: 500,
                    type: ApiErrorDto,
                    description: 'INTERNAL_SERVER_ERROR: safe internal failure.',
                })];
            __esDecorate(this, null, _eligibility_decorators, { kind: "method", name: "eligibility", static: false, private: false, access: { has: obj => "eligibility" in obj, get: obj => obj.eligibility }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _submit_decorators, { kind: "method", name: "submit", static: false, private: false, access: { has: obj => "submit" in obj, get: obj => obj.submit }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            RatingController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        rating = __runInitializers(this, _instanceExtraInitializers);
        constructor(rating) {
            this.rating = rating;
        }
        eligibility(authentication, productId) {
            return this.handle(() => this.rating.eligibility(authentication.customer.id, parseRatingProductId(productId)));
        }
        submit(authentication, productId, body) {
            return this.handle(() => this.rating.submit(authentication.customer.id, parseRatingProductId(productId), parseSubmitRatingRequest(body)));
        }
        // خطاهای شناخته‌شده را پایدار نگه می‌دارد و خطاهای ناشناخته را به پاسخ امن تبدیل می‌کند.
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof RatingError)
                    throw toRatingHttpException(error);
                throw safeInternalHttpException();
            }
        }
    };
    return RatingController = _classThis;
})();
export { RatingController };
