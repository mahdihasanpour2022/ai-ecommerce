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
import { Controller, Get, HttpCode, HttpException, Post, } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiExtraModels, ApiHeader, ApiOperation, ApiResponse, ApiTags, getSchemaPath, } from '@nestjs/swagger';
import { AuthenticationError } from '../authentication/authentication.errors.js';
import { readCookie } from '../authentication/cookie.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { ApiSuccess } from '../http/api-response.js';
import { CUSTOMER_AUTH_FLOW_COOKIE_NAME, CUSTOMER_AUTH_FLOW_COOKIE_PATH, CUSTOMER_ACCESS_COOKIE_NAME, CUSTOMER_CSRF_COOKIE_NAME, CUSTOMER_REFRESH_COOKIE_NAME, AUTH_FLOW_INVALID_MESSAGE, CUSTOMER_AUTH_BOOTSTRAPPED_MESSAGE, CUSTOMER_FLOW_FETCHED_MESSAGE, CUSTOMER_LOGOUT_MESSAGE, CUSTOMER_REGISTERED_MESSAGE, CUSTOMER_SESSION_REFRESHED_MESSAGE, INTERNAL_SERVER_ERROR_MESSAGE, OTP_REQUESTED_MESSAGE, OTP_SEND_UNAVAILABLE_MESSAGE, OTP_VERIFIED_MESSAGE, } from './customer-authentication.constants.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
import { CustomerRegistrationRequestDto, CustomerRegistrationResponseDto, parseCustomerRegistration, } from './customer-registration.dto.js';
import { CustomerAuthenticatedFlowDto, CustomerMobileRequiredFlowDto, CustomerOtpPendingFlowDto, CustomerRegistrationRequiredFlowDto, CustomerSessionBootstrapResponseDto, } from './customer-session.dto.js';
import { maskMobile, OtpRequestDto, OtpRequestResponseDto, parseOtpRequest, } from './otp-request.dto.js';
import { OtpAuthenticatedResponseDto, OtpRegistrationRequiredResponseDto, OtpVerificationRequestDto, parseOtpVerification, } from './otp-verification.dto.js';
let CustomerAuthenticationController = (() => {
    let _classDecorators = [ApiTags('Customer authentication'), ApiExtraModels(CustomerRegistrationResponseDto, CustomerAuthenticatedFlowDto, CustomerMobileRequiredFlowDto, CustomerOtpPendingFlowDto, CustomerRegistrationRequiredFlowDto, OtpAuthenticatedResponseDto, OtpRegistrationRequiredResponseDto), Controller('customer-auth')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _bootstrap_decorators;
    let _refresh_decorators;
    let _logout_decorators;
    let _flow_decorators;
    let _register_decorators;
    let _verifyOtp_decorators;
    let _requestOtp_decorators;
    var CustomerAuthenticationController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _bootstrap_decorators = [Post('bootstrap'), HttpCode(200), ApiSuccess({
                    code: 'CUSTOMER_AUTH_BOOTSTRAPPED',
                    message: CUSTOMER_AUTH_BOOTSTRAPPED_MESSAGE,
                    kind: 'single',
                }), ApiCookieAuth('customerRefresh'), ApiOperation({ summary: 'Validate or recover the current Storefront customer session' }), ApiResponse({
                    status: 200,
                    type: CustomerSessionBootstrapResponseDto,
                    description: 'Returns the current customer and session-bound CSRF state.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Readable CSRF cookie and replacement credentials when refresh was required.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': { schema: { type: 'string', example: 'no-store' } },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Authentication/session failure.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Untrusted request boundary.' }), ApiResponse({ status: 429, type: ApiErrorDto, description: 'Refresh throttle response.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _refresh_decorators = [Post('refresh'), HttpCode(200), ApiSuccess({ code: 'CUSTOMER_SESSION_REFRESHED', message: CUSTOMER_SESSION_REFRESHED_MESSAGE, kind: 'none' }), ApiCookieAuth('customerRefresh'), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current customer session CSRF credential.',
                    schema: { type: 'string' },
                }), ApiOperation({ summary: 'Rotate or narrowly recover the current customer Refresh credential' }), ApiResponse({
                    status: 200,
                    description: 'Customer credentials rotated or safely recovered within the grace window.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Replacement Access and Refresh HttpOnly cookies.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': { schema: { type: 'string', example: 'no-store' } },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Refresh/session failure or reuse.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' }), ApiResponse({ status: 429, type: ApiErrorDto, description: 'Refresh throttle response.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _logout_decorators = [Post('logout'), HttpCode(200), ApiSuccess({ code: 'CUSTOMER_LOGOUT', message: CUSTOMER_LOGOUT_MESSAGE, kind: 'none' }), ApiCookieAuth('customerRefresh'), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current customer session CSRF credential.',
                    schema: { type: 'string' },
                }), ApiOperation({ summary: 'Revoke and clear only the current Storefront customer session' }), ApiResponse({
                    status: 200,
                    description: 'Current customer session revoked and all customer cookies expired.',
                    headers: {
                        'Set-Cookie': { schema: { type: 'string' } },
                        'Cache-Control': { schema: { type: 'string', example: 'no-store' } },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Unknown customer session.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _flow_decorators = [Get('flow'), ApiSuccess({ code: 'CUSTOMER_FLOW_FETCHED', message: CUSTOMER_FLOW_FETCHED_MESSAGE, kind: 'single' }), ApiOperation({ summary: 'Return the authoritative non-enumerating customer auth flow stage' }), ApiResponse({
                    status: 200,
                    schema: {
                        oneOf: [
                            { $ref: getSchemaPath(CustomerMobileRequiredFlowDto) },
                            { $ref: getSchemaPath(CustomerOtpPendingFlowDto) },
                            { $ref: getSchemaPath(CustomerRegistrationRequiredFlowDto) },
                            { $ref: getSchemaPath(CustomerAuthenticatedFlowDto) },
                        ],
                    },
                    headers: {
                        'Set-Cookie': { description: 'Expires invalid flow or session cookies.', schema: { type: 'string' } },
                        'Cache-Control': { schema: { type: 'string', example: 'no-store' } },
                    },
                }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Untrusted request boundary.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _register_decorators = [Post('register'), HttpCode(200), ApiSuccess({ code: 'CUSTOMER_REGISTERED', message: CUSTOMER_REGISTERED_MESSAGE, kind: 'single' }), ApiOperation({ summary: 'Complete Storefront customer registration from verified flow state' }), ApiBody({ type: CustomerRegistrationRequestDto }), ApiResponse({
                    status: 200,
                    type: CustomerRegistrationResponseDto,
                    description: 'Creates the customer once and establishes an authenticated customer session.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Expires registration flow state and issues customer session cookies.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Invalid or consumed flow.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Untrusted request or disabled account.' }), ApiResponse({ status: 410, type: ApiErrorDto, description: 'Expired registration flow.' }), ApiResponse({ status: 422, type: ApiErrorDto, description: 'Invalid customer names.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _verifyOtp_decorators = [Post('otp/verify'), HttpCode(200), ApiSuccess({ code: 'OTP_VERIFIED', message: OTP_VERIFIED_MESSAGE, kind: 'single' }), ApiOperation({ summary: 'Verify a Storefront customer OTP and advance the browser flow' }), ApiBody({ type: OtpVerificationRequestDto }), ApiResponse({
                    status: 200,
                    schema: {
                        oneOf: [
                            { $ref: getSchemaPath(OtpAuthenticatedResponseDto) },
                            { $ref: getSchemaPath(OtpRegistrationRequiredResponseDto) },
                        ],
                    },
                    description: 'Authenticates an existing customer or issues registration-only flow state.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Customer session cookies or a rotated registration-flow cookie.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Invalid or consumed flow.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Untrusted request or disabled account.' }), ApiResponse({ status: 410, type: ApiErrorDto, description: 'Expired OTP challenge.' }), ApiResponse({ status: 422, type: ApiErrorDto, description: 'Invalid OTP code.' }), ApiResponse({
                    status: 429,
                    type: ApiErrorDto,
                    description: 'OTP attempt or IP limit exceeded.',
                    headers: {
                        'Retry-After': {
                            description: 'Present for time-based IP throttling.',
                            schema: { type: 'integer', minimum: 1 },
                        },
                    },
                }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })];
            _requestOtp_decorators = [Post('otp/request'), HttpCode(200), ApiSuccess({ code: 'OTP_REQUESTED', message: OTP_REQUESTED_MESSAGE, kind: 'single' }), ApiOperation({ summary: 'Request or resend a Storefront customer OTP' }), ApiBody({ type: OtpRequestDto }), ApiResponse({
                    status: 200,
                    type: OtpRequestResponseDto,
                    description: 'A generic response for both existing and new customers.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Opaque, host-only customer authentication flow cookie.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Untrusted request boundary.' }), ApiResponse({ status: 422, type: ApiErrorDto, description: 'Invalid mobile number.' }), ApiResponse({
                    status: 429,
                    type: ApiErrorDto,
                    description: 'Resend cooldown or OTP request limit.',
                    headers: {
                        'Retry-After': {
                            description: 'Seconds until another request is allowed.',
                            schema: { type: 'integer', minimum: 1 },
                        },
                    },
                }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' }), ApiResponse({ status: 503, type: ApiErrorDto, description: 'OTP delivery unavailable.' })];
            __esDecorate(this, null, _bootstrap_decorators, { kind: "method", name: "bootstrap", static: false, private: false, access: { has: obj => "bootstrap" in obj, get: obj => obj.bootstrap }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _refresh_decorators, { kind: "method", name: "refresh", static: false, private: false, access: { has: obj => "refresh" in obj, get: obj => obj.refresh }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _logout_decorators, { kind: "method", name: "logout", static: false, private: false, access: { has: obj => "logout" in obj, get: obj => obj.logout }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _flow_decorators, { kind: "method", name: "flow", static: false, private: false, access: { has: obj => "flow" in obj, get: obj => obj.flow }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _register_decorators, { kind: "method", name: "register", static: false, private: false, access: { has: obj => "register" in obj, get: obj => obj.register }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _verifyOtp_decorators, { kind: "method", name: "verifyOtp", static: false, private: false, access: { has: obj => "verifyOtp" in obj, get: obj => obj.verifyOtp }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _requestOtp_decorators, { kind: "method", name: "requestOtp", static: false, private: false, access: { has: obj => "requestOtp" in obj, get: obj => obj.requestOtp }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CustomerAuthenticationController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        requestService = __runInitializers(this, _instanceExtraInitializers);
        requestSecurity;
        registrationService;
        sessionService;
        verificationService;
        verificationSecurity;
        loginSecurity;
        environment;
        constructor(requestService, requestSecurity, registrationService, sessionService, verificationService, verificationSecurity, loginSecurity, environment) {
            this.requestService = requestService;
            this.requestSecurity = requestSecurity;
            this.registrationService = registrationService;
            this.sessionService = sessionService;
            this.verificationService = verificationService;
            this.verificationSecurity = verificationSecurity;
            this.loginSecurity = loginSecurity;
            this.environment = environment;
        }
        // نشست فعلی را بازیابی و در صورت نیاز credentialهای چرخیده را فقط در cookie قرار می‌دهد.
        async bootstrap(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                const result = await this.sessionService.bootstrap(request);
                const cookies = [
                    this.csrfCookie(result.csrfToken, result.authentication.sessionExpiresAt),
                ];
                if (result.credentials !== null) {
                    cookies.unshift(this.sessionCookie(CUSTOMER_ACCESS_COOKIE_NAME, result.credentials.accessToken, result.credentials.accessExpiresAt), this.sessionCookie(CUSTOMER_REFRESH_COOKIE_NAME, result.credentials.refreshToken, result.credentials.sessionExpiresAt));
                }
                response.setHeader('Set-Cookie', cookies);
                return { customer: result.authentication.customer, csrfToken: result.csrfToken };
            }
            catch (error) {
                return this.sessionFailure(error, response);
            }
        }
        // Refresh موفق فقط credentialهای HttpOnly را جایگزین و بدنه حساس را خالی نگه می‌دارد.
        async refresh(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                const result = await this.sessionService.refresh(request);
                response.setHeader('Set-Cookie', [
                    this.sessionCookie(CUSTOMER_ACCESS_COOKIE_NAME, result.accessToken, result.accessExpiresAt),
                    this.sessionCookie(CUSTOMER_REFRESH_COOKIE_NAME, result.refreshToken, result.sessionExpiresAt),
                ]);
            }
            catch (error) {
                return this.sessionFailure(error, response);
            }
        }
        // خروج موفق نشست جاری را باطل و فقط cookieهای حوزه مشتری را منقضی می‌کند.
        async logout(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                await this.sessionService.logout(request);
                response.setHeader('Set-Cookie', this.expiredSessionCookies());
            }
            catch (error) {
                return this.sessionFailure(error, response);
            }
        }
        // مرحله قابل نمایش را فقط از cookieهای HttpOnly و رکوردهای معتبر سرور تعیین می‌کند.
        async flow(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                const result = await this.sessionService.flow(request);
                const cookies = [
                    ...(result.clearFlow ? [this.expiredFlowCookie()] : []),
                    ...(result.clearSession ? this.expiredSessionCookies() : []),
                ];
                if (cookies.length > 0)
                    response.setHeader('Set-Cookie', cookies);
                return result.response;
            }
            catch (error) {
                return this.sessionFailure(error, response);
            }
        }
        // ثبت‌نام را فقط از grant کوکی‌شده تکمیل و در همان پاسخ نشست مستقل مشتری را صادر می‌کند.
        async register(body, request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                this.loginSecurity.assertRequestBoundary(request);
                const flowCookie = readCookie(request, CUSTOMER_AUTH_FLOW_COOKIE_NAME);
                if (flowCookie.kind !== 'present' || !/^[A-Za-z0-9_-]{43}$/u.test(flowCookie.value)) {
                    response.setHeader('Set-Cookie', this.expiredFlowCookie());
                    throw new CustomerAuthenticationError(401, 'AUTH_FLOW_INVALID', AUTH_FLOW_INVALID_MESSAGE);
                }
                const result = await this.registrationService.register(flowCookie.value, parseCustomerRegistration(body));
                response.setHeader('Set-Cookie', [
                    this.expiredFlowCookie(),
                    this.sessionCookie(CUSTOMER_ACCESS_COOKIE_NAME, result.credentials.accessToken, result.credentials.accessExpiresAt),
                    this.sessionCookie(CUSTOMER_REFRESH_COOKIE_NAME, result.credentials.refreshToken, result.credentials.sessionExpiresAt),
                    this.csrfCookie(result.credentials.csrfToken, result.credentials.sessionExpiresAt),
                ]);
                return { nextStep: 'AUTHENTICATED', redirectTo: '/', customer: result.customer };
            }
            catch (error) {
                if (error instanceof AuthenticationError || error instanceof CustomerAuthenticationError) {
                    if (error instanceof CustomerAuthenticationError &&
                        ['AUTH_FLOW_INVALID', 'REGISTRATION_GRANT_EXPIRED', 'CUSTOMER_ACCOUNT_DISABLED'].includes(error.code)) {
                        response.setHeader('Set-Cookie', this.expiredFlowCookie());
                    }
                    throw new HttpException(this.errorEnvelope(error), error.statusCode);
                }
                throw new HttpException({
                    statusCode: 500,
                    code: 'INTERNAL_SERVER_ERROR',
                    message: INTERNAL_SERVER_ERROR_MESSAGE,
                    details: [],
                }, 500);
            }
        }
        // جریان cookie، بودجه تلاش و انتقال به نشست یا ثبت‌نام را بدون افشای authority هماهنگ می‌کند.
        async verifyOtp(body, request, response) {
            response.setHeader('Cache-Control', 'no-store');
            let reservation;
            let reservationSettled = false;
            try {
                this.loginSecurity.assertRequestBoundary(request);
                const flowCookie = readCookie(request, CUSTOMER_AUTH_FLOW_COOKIE_NAME);
                if (flowCookie.kind !== 'present' ||
                    !/^[A-Za-z0-9_-]{43}$/u.test(flowCookie.value)) {
                    response.setHeader('Set-Cookie', this.expiredFlowCookie());
                    throw new CustomerAuthenticationError(401, 'AUTH_FLOW_INVALID', AUTH_FLOW_INVALID_MESSAGE);
                }
                reservation = this.verificationSecurity.reserve(request);
                const result = await this.verificationService.verify(flowCookie.value, parseOtpVerification(body));
                this.verificationSecurity.release(reservation);
                reservationSettled = true;
                if (result.nextStep === 'REGISTRATION_REQUIRED') {
                    response.setHeader('Set-Cookie', this.flowCookie(result.flowToken, result.expiresAt));
                    return { nextStep: 'REGISTRATION_REQUIRED' };
                }
                response.setHeader('Set-Cookie', [
                    this.expiredFlowCookie(),
                    this.sessionCookie(CUSTOMER_ACCESS_COOKIE_NAME, result.credentials.accessToken, result.credentials.accessExpiresAt),
                    this.sessionCookie(CUSTOMER_REFRESH_COOKIE_NAME, result.credentials.refreshToken, result.credentials.sessionExpiresAt),
                    this.csrfCookie(result.credentials.csrfToken, result.credentials.sessionExpiresAt),
                ]);
                return { nextStep: 'AUTHENTICATED', customer: result.customer };
            }
            catch (error) {
                if (reservation !== undefined && !reservationSettled) {
                    if (error instanceof CustomerAuthenticationError &&
                        (error.code === 'OTP_INVALID' || error.code === 'OTP_ATTEMPTS_EXCEEDED')) {
                        this.verificationSecurity.commitFailure(reservation);
                    }
                    else {
                        this.verificationSecurity.release(reservation);
                    }
                }
                if (error instanceof AuthenticationError || error instanceof CustomerAuthenticationError) {
                    if (error instanceof CustomerAuthenticationError &&
                        ['AUTH_FLOW_INVALID', 'OTP_EXPIRED', 'OTP_ATTEMPTS_EXCEEDED', 'CUSTOMER_ACCOUNT_DISABLED'].includes(error.code)) {
                        response.setHeader('Set-Cookie', this.expiredFlowCookie());
                    }
                    if (error.retryAfterSeconds !== undefined) {
                        response.setHeader('Retry-After', String(error.retryAfterSeconds));
                    }
                    throw new HttpException(this.errorEnvelope(error), error.statusCode);
                }
                throw new HttpException({
                    statusCode: 500,
                    code: 'INTERNAL_SERVER_ERROR',
                    message: INTERNAL_SERVER_ERROR_MESSAGE,
                    details: [],
                }, 500);
            }
        }
        // مرز درخواست، ظرفیت IP، cookie جریان و پاسخ عمومی را در یک نقطه هماهنگ می‌کند.
        async requestOtp(body, request, response) {
            response.setHeader('Cache-Control', 'no-store');
            let reservation;
            let reservationSettled = false;
            try {
                this.loginSecurity.assertRequestBoundary(request);
                const input = parseOtpRequest(body);
                reservation = this.requestSecurity.reserve(request);
                const result = await this.requestService.request(input.mobile);
                if (result.deliveryStatus === 'REJECTED') {
                    this.requestSecurity.release(reservation);
                    reservationSettled = true;
                    response.setHeader('Set-Cookie', this.expiredFlowCookie());
                    throw new CustomerAuthenticationError(503, 'OTP_SEND_UNAVAILABLE', OTP_SEND_UNAVAILABLE_MESSAGE);
                }
                this.requestSecurity.commit(reservation);
                reservationSettled = true;
                response.setHeader('Set-Cookie', this.flowCookie(result.flowToken, result.expiresAt));
                if (result.deliveryStatus === 'UNKNOWN') {
                    throw new CustomerAuthenticationError(503, 'OTP_SEND_UNAVAILABLE', OTP_SEND_UNAVAILABLE_MESSAGE);
                }
                return {
                    stage: 'OTP_PENDING',
                    maskedMobile: maskMobile(result.mobile),
                    expiresAt: result.expiresAt.toISOString(),
                    resendAvailableAt: result.resendAvailableAt.toISOString(),
                };
            }
            catch (error) {
                if (reservation !== undefined && !reservationSettled) {
                    this.requestSecurity.release(reservation);
                }
                if (error instanceof AuthenticationError || error instanceof CustomerAuthenticationError) {
                    if (error.retryAfterSeconds !== undefined) {
                        response.setHeader('Retry-After', String(error.retryAfterSeconds));
                    }
                    throw new HttpException(this.errorEnvelope(error), error.statusCode);
                }
                throw new HttpException({
                    statusCode: 500,
                    code: 'INTERNAL_SERVER_ERROR',
                    message: INTERNAL_SERVER_ERROR_MESSAGE,
                    details: [],
                }, 500);
            }
        }
        flowCookie(token, expiresAt) {
            return [
                `${CUSTOMER_AUTH_FLOW_COOKIE_NAME}=${token}`,
                `Path=${CUSTOMER_AUTH_FLOW_COOKIE_PATH}`,
                `Max-Age=${Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))}`,
                `Expires=${expiresAt.toUTCString()}`,
                'HttpOnly',
                'SameSite=Strict',
                ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
            ].join('; ');
        }
        expiredFlowCookie() {
            return [
                `${CUSTOMER_AUTH_FLOW_COOKIE_NAME}=`,
                `Path=${CUSTOMER_AUTH_FLOW_COOKIE_PATH}`,
                'Max-Age=0',
                'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
                'HttpOnly',
                'SameSite=Strict',
                ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
            ].join('; ');
        }
        sessionCookie(name, value, expiresAt) {
            return [
                `${name}=${value}`,
                'Path=/',
                `Max-Age=${Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))}`,
                `Expires=${expiresAt.toUTCString()}`,
                'HttpOnly',
                'SameSite=Lax',
                ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
            ].join('; ');
        }
        csrfCookie(value, expiresAt) {
            return [
                `${CUSTOMER_CSRF_COOKIE_NAME}=${value}`,
                'Path=/',
                `Max-Age=${Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))}`,
                `Expires=${expiresAt.toUTCString()}`,
                'SameSite=Strict',
                ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
            ].join('; ');
        }
        expiredSessionCookies() {
            return [
                this.expiredSessionCookie(CUSTOMER_ACCESS_COOKIE_NAME),
                this.expiredSessionCookie(CUSTOMER_REFRESH_COOKIE_NAME),
                this.expiredCsrfCookie(),
            ];
        }
        expiredSessionCookie(name) {
            return [
                `${name}=`,
                'Path=/',
                'Max-Age=0',
                'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
                'HttpOnly',
                'SameSite=Lax',
                ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
            ].join('; ');
        }
        expiredCsrfCookie() {
            return [
                `${CUSTOMER_CSRF_COOKIE_NAME}=`,
                'Path=/',
                'Max-Age=0',
                'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
                'SameSite=Strict',
                ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
            ].join('; ');
        }
        // خطاهای قطعی نشست را به پاسخ امن تبدیل و authority منقضی را از مرورگر پاک می‌کند.
        sessionFailure(error, response) {
            if (error instanceof AuthenticationError || error instanceof CustomerAuthenticationError) {
                if (error.retryAfterSeconds !== undefined) {
                    response.setHeader('Retry-After', String(error.retryAfterSeconds));
                }
                if (error instanceof CustomerAuthenticationError &&
                    [
                        'AUTHENTICATION_REQUIRED',
                        'CUSTOMER_ACCOUNT_DISABLED',
                        'REFRESH_TOKEN_EXPIRED',
                        'REFRESH_TOKEN_INVALID',
                        'REFRESH_TOKEN_REUSED',
                    ].includes(error.code)) {
                    response.setHeader('Set-Cookie', this.expiredSessionCookies());
                }
                throw new HttpException(this.errorEnvelope(error), error.statusCode);
            }
            throw new HttpException({
                statusCode: 500,
                code: 'INTERNAL_SERVER_ERROR',
                message: INTERNAL_SERVER_ERROR_MESSAGE,
                details: [],
            }, 500);
        }
        errorEnvelope(error) {
            return {
                statusCode: error.statusCode,
                code: error.code,
                message: error.message,
                details: [],
            };
        }
    };
    return CustomerAuthenticationController = _classThis;
})();
export { CustomerAuthenticationController };
