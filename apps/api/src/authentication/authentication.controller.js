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
import { Controller, Get, HttpCode, HttpException, Post, UseGuards, } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { AccessAuthenticationGuard } from './access-authentication.guard.js';
import { ACCESS_COOKIE_NAME, CSRF_COOKIE_NAME, REFRESH_COOKIE_NAME, } from './authentication.constants.js';
import { AuthenticationError } from './authentication.errors.js';
import { safeInternalHttpException, toAuthenticationHttpException } from './authentication-http.js';
import { ApiErrorDto, LoginRequestDto, LoginResponseDto, parseLoginRequest } from './login.dto.js';
import { CsrfResponseDto, AuthenticationBootstrapResponseDto, CurrentAuthenticationResponseDto, } from './protected-authentication.dto.js';
import { ApiSuccess } from '../http/api-response.js';
let AuthenticationController = (() => {
    let _classDecorators = [ApiTags('common / authentication'), Controller('auth')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _logout_decorators;
    let _bootstrap_decorators;
    let _refresh_decorators;
    let _csrf_decorators;
    let _me_decorators;
    let _login_decorators;
    var AuthenticationController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _logout_decorators = [Post('logout'), HttpCode(200), ApiSuccess({ code: 'LOGOUT_SUCCESS', message: 'خروج با موفقیت انجام شد.', kind: 'none' }), ApiCookieAuth('adminRefresh'), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
                    schema: { type: 'string' },
                }), ApiOperation({ summary: 'Revoke and clear the current browser session' }), ApiResponse({
                    status: 200,
                    description: 'Current known session revoked idempotently and both cookies cleared.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Expired host-only Access and Refresh HttpOnly cookies.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Unknown authentication session.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _bootstrap_decorators = [Post('bootstrap'), HttpCode(200), ApiSuccess({
                    code: 'AUTHENTICATION_BOOTSTRAPPED',
                    message: 'نشست کاربری با موفقیت بررسی شد.',
                    kind: 'single',
                }), ApiCookieAuth('adminRefresh'), ApiOperation({ summary: 'Validate or recover the current Admin browser session' }), ApiResponse({
                    status: 200,
                    type: AuthenticationBootstrapResponseDto,
                    description: 'Returns current identity/authorization and CSRF state; refreshes credentials when required.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Readable CSRF cookie and, when refreshed, replacement HttpOnly credentials.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Authentication/session failure.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Origin or permission failure.' }), ApiResponse({ status: 429, type: ApiErrorDto, description: 'Refresh throttle response.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _refresh_decorators = [Post('refresh'), HttpCode(200), ApiSuccess({ code: 'TOKEN_REFRESHED', message: 'نشست با موفقیت تمدید شد.', kind: 'none' }), ApiCookieAuth('adminRefresh'), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
                    schema: { type: 'string' },
                }), ApiOperation({ summary: 'Rotate or narrowly recover the current Refresh credential' }), ApiResponse({
                    status: 200,
                    description: 'Credentials rotated or latest in-grace credential safely reissued.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Replacement host-only Access and Refresh HttpOnly cookies.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Refresh/session failure or reuse.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF or permission failure.' }), ApiResponse({
                    status: 429,
                    type: ApiErrorDto,
                    description: 'Generic refresh throttle response.',
                    headers: {
                        'Retry-After': {
                            description: 'Seconds until another attempt is allowed.',
                            schema: { type: 'integer', minimum: 1 },
                        },
                    },
                }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _csrf_decorators = [Get('csrf'), ApiSuccess({
                    code: 'CSRF_TOKEN_FETCHED',
                    message: 'توکن امنیتی با موفقیت دریافت شد.',
                    kind: 'single',
                }), ApiCookieAuth('adminRefresh'), ApiOperation({ summary: 'Bootstrap the current session CSRF token without rotation' }), ApiResponse({
                    status: 200,
                    type: CsrfResponseDto,
                    description: 'Returns the existing session-bound token after Refresh/session validation.',
                    headers: {
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Authentication/session failure.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Current Admin lacks access.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _me_decorators = [Get('me'), ApiSuccess({
                    code: 'CURRENT_ADMIN_FETCHED',
                    message: 'اطلاعات کاربر با موفقیت دریافت شد.',
                    kind: 'single',
                }), UseGuards(AccessAuthenticationGuard), ApiCookieAuth('adminAccess'), ApiOperation({ summary: 'Return current Admin identity and effective authorization' }), ApiResponse({
                    status: 200,
                    type: CurrentAuthenticationResponseDto,
                    description: 'Current server-authoritative Admin identity, Roles, and Permissions.',
                    headers: {
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Access/session/Admin failure.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'Insufficient current permission.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _login_decorators = [Post('login'), HttpCode(200), ApiSuccess({ code: 'LOGIN_SUCCESS', message: 'ورود با موفقیت انجام شد.', kind: 'single' }), ApiOperation({ summary: 'Establish an Admin browser session' }), ApiBody({ type: LoginRequestDto }), ApiResponse({
                    status: 200,
                    type: LoginResponseDto,
                    description: 'Session established. Authentication tokens are issued only as HttpOnly cookies.',
                    headers: {
                        'Set-Cookie': {
                            description: 'Host-only Access and Refresh HttpOnly cookies.',
                            schema: { type: 'string' },
                        },
                        'Cache-Control': {
                            description: 'Always no-store.',
                            schema: { type: 'string', example: 'no-store' },
                        },
                    },
                }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'Malformed login request.' }), ApiResponse({
                    status: 403,
                    type: ApiErrorDto,
                    description: 'Untrusted Origin/Referer or Fetch Metadata.',
                }), ApiResponse({
                    status: 401,
                    type: ApiErrorDto,
                    description: 'Generic invalid credentials response.',
                }), ApiResponse({
                    status: 429,
                    type: ApiErrorDto,
                    description: 'Generic authentication throttle response.',
                    headers: {
                        'Retry-After': {
                            description: 'Seconds until another attempt is allowed.',
                            schema: { type: 'integer', minimum: 1 },
                        },
                    },
                }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            __esDecorate(this, null, _logout_decorators, { kind: "method", name: "logout", static: false, private: false, access: { has: obj => "logout" in obj, get: obj => obj.logout }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _bootstrap_decorators, { kind: "method", name: "bootstrap", static: false, private: false, access: { has: obj => "bootstrap" in obj, get: obj => obj.bootstrap }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _refresh_decorators, { kind: "method", name: "refresh", static: false, private: false, access: { has: obj => "refresh" in obj, get: obj => obj.refresh }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _csrf_decorators, { kind: "method", name: "csrf", static: false, private: false, access: { has: obj => "csrf" in obj, get: obj => obj.csrf }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _me_decorators, { kind: "method", name: "me", static: false, private: false, access: { has: obj => "me" in obj, get: obj => obj.me }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _login_decorators, { kind: "method", name: "login", static: false, private: false, access: { has: obj => "login" in obj, get: obj => obj.login }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            AuthenticationController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        authentication = __runInitializers(this, _instanceExtraInitializers);
        bootstrapAuthentication;
        protectedAuthentication;
        refreshAuthentication;
        logoutAuthentication;
        security;
        environment;
        constructor(authentication, bootstrapAuthentication, protectedAuthentication, refreshAuthentication, logoutAuthentication, security, environment) {
            this.authentication = authentication;
            this.bootstrapAuthentication = bootstrapAuthentication;
            this.protectedAuthentication = protectedAuthentication;
            this.refreshAuthentication = refreshAuthentication;
            this.logoutAuthentication = logoutAuthentication;
            this.security = security;
            this.environment = environment;
        }
        async logout(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                await this.logoutAuthentication.logout(request);
                response.setHeader('Set-Cookie', [
                    this.serializeExpiredCookie(ACCESS_COOKIE_NAME),
                    this.serializeExpiredCookie(REFRESH_COOKIE_NAME),
                    this.serializeExpiredCsrfCookie(),
                ]);
            }
            catch (error) {
                if (error instanceof AuthenticationError)
                    throw toAuthenticationHttpException(error);
                throw safeInternalHttpException();
            }
        }
        async bootstrap(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                const result = await this.bootstrapAuthentication.bootstrap(request);
                const cookies = [
                    this.serializeCsrfCookie(result.csrfToken, result.authentication.sessionExpiresAt),
                ];
                if (result.credentials !== null) {
                    cookies.unshift(this.serializeCookie(ACCESS_COOKIE_NAME, result.credentials.accessToken, result.credentials.accessExpiresAt), this.serializeCookie(REFRESH_COOKIE_NAME, result.credentials.refreshToken, result.credentials.sessionExpiresAt));
                }
                response.setHeader('Set-Cookie', cookies);
                return this.authenticationResponse(result.authentication, result.csrfToken);
            }
            catch (error) {
                if (error instanceof AuthenticationError) {
                    if (error.retryAfterSeconds !== undefined) {
                        response.setHeader('Retry-After', String(error.retryAfterSeconds));
                    }
                    throw toAuthenticationHttpException(error);
                }
                throw safeInternalHttpException();
            }
        }
        async refresh(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                const credentials = await this.refreshAuthentication.refresh(request);
                response.setHeader('Set-Cookie', [
                    this.serializeCookie(ACCESS_COOKIE_NAME, credentials.accessToken, credentials.accessExpiresAt),
                    this.serializeCookie(REFRESH_COOKIE_NAME, credentials.refreshToken, credentials.sessionExpiresAt),
                ]);
            }
            catch (error) {
                if (error instanceof AuthenticationError) {
                    if (error.retryAfterSeconds !== undefined) {
                        response.setHeader('Retry-After', String(error.retryAfterSeconds));
                    }
                    throw toAuthenticationHttpException(error);
                }
                throw safeInternalHttpException();
            }
        }
        async csrf(request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                const result = await this.protectedAuthentication.bootstrapCsrf(request);
                response.setHeader('Set-Cookie', this.serializeCsrfCookie(result.csrfToken, result.authentication.sessionExpiresAt));
                return { csrfToken: result.csrfToken };
            }
            catch (error) {
                if (error instanceof AuthenticationError)
                    throw toAuthenticationHttpException(error);
                throw safeInternalHttpException();
            }
        }
        me(authentication, response) {
            response.setHeader('Cache-Control', 'no-store');
            return {
                admin: { ...authentication.admin },
                authorization: {
                    roles: [...authentication.roles],
                    permissions: [...authentication.permissions],
                },
            };
        }
        async login(body, request, response) {
            response.setHeader('Cache-Control', 'no-store');
            try {
                this.security.assertRequestBoundary(request);
                this.security.consumeIpAttempt(request);
                const input = parseLoginRequest(body);
                const credentials = await this.authentication.login(input);
                response.setHeader('Set-Cookie', [
                    this.serializeCookie(ACCESS_COOKIE_NAME, credentials.accessToken, credentials.accessExpiresAt),
                    this.serializeCookie(REFRESH_COOKIE_NAME, credentials.refreshToken, credentials.sessionExpiresAt),
                    this.serializeCsrfCookie(credentials.csrfToken, credentials.sessionExpiresAt),
                ]);
                const current = await this.protectedAuthentication.authenticateSession(credentials.sessionId);
                return this.authenticationResponse(current, credentials.csrfToken);
            }
            catch (error) {
                if (error instanceof AuthenticationError) {
                    if (error.retryAfterSeconds !== undefined) {
                        response.setHeader('Retry-After', String(error.retryAfterSeconds));
                    }
                    throw new HttpException(this.errorEnvelope(error), error.statusCode);
                }
                throw new HttpException({
                    statusCode: 500,
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'خطای داخلی سرور رخ داد.',
                    details: [],
                }, 500);
            }
        }
        errorEnvelope(error) {
            return {
                statusCode: error.statusCode,
                code: error.code,
                message: error.message,
                details: [],
            };
        }
        authenticationResponse(authentication, csrfToken) {
            return {
                csrfToken,
                admin: { ...authentication.admin },
                authorization: {
                    roles: [...authentication.roles],
                    permissions: [...authentication.permissions],
                },
            };
        }
        serializeCookie(name, value, expiresAt) {
            const secure = this.environment.nodeEnv === 'production';
            const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
            return [
                `${name}=${value}`,
                'Path=/',
                `Max-Age=${maxAge}`,
                `Expires=${expiresAt.toUTCString()}`,
                'HttpOnly',
                'SameSite=Lax',
                ...(secure ? ['Secure'] : []),
            ].join('; ');
        }
        serializeExpiredCookie(name) {
            const secure = this.environment.nodeEnv === 'production';
            return [
                `${name}=`,
                'Path=/',
                'Max-Age=0',
                'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
                'HttpOnly',
                'SameSite=Lax',
                ...(secure ? ['Secure'] : []),
            ].join('; ');
        }
        serializeCsrfCookie(value, expiresAt) {
            const secure = this.environment.nodeEnv === 'production';
            const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
            return [
                `${CSRF_COOKIE_NAME}=${value}`,
                'Path=/',
                `Max-Age=${maxAge}`,
                `Expires=${expiresAt.toUTCString()}`,
                'SameSite=Strict',
                ...(secure ? ['Secure'] : []),
            ].join('; ');
        }
        serializeExpiredCsrfCookie() {
            const secure = this.environment.nodeEnv === 'production';
            return [
                `${CSRF_COOKIE_NAME}=`,
                'Path=/',
                'Max-Age=0',
                'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
                'SameSite=Strict',
                ...(secure ? ['Secure'] : []),
            ].join('; ');
        }
    };
    return AuthenticationController = _classThis;
})();
export { AuthenticationController };
