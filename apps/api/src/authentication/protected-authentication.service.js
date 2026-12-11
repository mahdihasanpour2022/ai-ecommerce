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
import { Injectable } from '@nestjs/common';
import { errors as joseErrors, jwtVerify } from 'jose';
import { ACCESS_COOKIE_NAME, ACCOUNT_DISABLED_MESSAGE, AUTHENTICATION_REQUIRED_MESSAGE, INSUFFICIENT_PERMISSION_MESSAGE, INVALID_ACCESS_TOKEN_MESSAGE, REFRESH_COOKIE_NAME, REFRESH_TOKEN_EXPIRED_MESSAGE, REFRESH_TOKEN_INVALID_MESSAGE, } from './authentication.constants.js';
import { AuthenticationError } from './authentication.errors.js';
import { readCookie } from './cookie.js';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const ACCESS_CLAIMS = ['aud', 'exp', 'iat', 'iss', 'jti', 'sid', 'sub'];
const ACCESS_HEADERS = ['alg', 'kid', 'typ'];
let ProtectedAuthenticationService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProtectedAuthenticationService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProtectedAuthenticationService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        crypto;
        environment;
        constructor(repository, crypto, environment) {
            this.repository = repository;
            this.crypto = crypto;
            this.environment = environment;
        }
        async authenticateAccess(request, now = new Date()) {
            const cookie = readCookie(request, ACCESS_COOKIE_NAME);
            if (cookie.kind === 'missing') {
                throw new AuthenticationError(401, 'AUTHENTICATION_REQUIRED', AUTHENTICATION_REQUIRED_MESSAGE);
            }
            if (cookie.kind === 'invalid')
                this.invalidAccess();
            let payload;
            let protectedHeader;
            try {
                const verification = await jwtVerify(cookie.value, (header) => {
                    if (!this.hasExactKeys(header, ACCESS_HEADERS))
                        this.invalidAccess();
                    if (header.alg !== 'EdDSA' || header.typ !== 'at+jwt' || typeof header.kid !== 'string') {
                        this.invalidAccess();
                    }
                    const key = this.environment.authentication.jwtPublicKeys.get(header.kid);
                    if (key === undefined)
                        this.invalidAccess();
                    return key;
                }, {
                    algorithms: ['EdDSA'],
                    typ: 'at+jwt',
                    issuer: this.environment.authentication.jwtIssuer,
                    audience: this.environment.authentication.jwtAudience,
                    requiredClaims: ['sub', 'sid', 'jti', 'iat', 'exp'],
                    currentDate: now,
                });
                payload = verification.payload;
                protectedHeader = verification.protectedHeader;
            }
            catch (error) {
                if (error instanceof AuthenticationError)
                    throw error;
                if (error instanceof joseErrors.JWTExpired) {
                    throw new AuthenticationError(401, 'ACCESS_TOKEN_EXPIRED', '');
                }
                this.invalidAccess();
            }
            if (!this.hasExactKeys(payload, ACCESS_CLAIMS))
                this.invalidAccess();
            const nowSeconds = Math.floor(now.getTime() / 1000);
            if (typeof payload.sub !== 'string' ||
                !UUID_PATTERN.test(payload.sub) ||
                typeof payload.sid !== 'string' ||
                !UUID_PATTERN.test(payload.sid) ||
                typeof payload.jti !== 'string' ||
                !UUID_PATTERN.test(payload.jti) ||
                typeof payload.iat !== 'number' ||
                !Number.isInteger(payload.iat) ||
                payload.iat > nowSeconds ||
                typeof payload.exp !== 'number' ||
                !Number.isInteger(payload.exp) ||
                payload.exp - payload.iat !== this.environment.authentication.accessTokenTtlSeconds ||
                payload.iss !== this.environment.authentication.jwtIssuer ||
                payload.aud !== this.environment.authentication.jwtAudience ||
                protectedHeader.kid === undefined) {
                this.invalidAccess();
            }
            const session = await this.repository.findCurrentSession(payload.sid);
            if (session === null || session.adminUserId !== payload.sub)
                this.invalidAccess();
            return this.toCurrentAuthentication(session, now);
        }
        async bootstrapCsrf(request, now = new Date()) {
            const cookie = readCookie(request, REFRESH_COOKIE_NAME);
            if (cookie.kind === 'missing') {
                throw new AuthenticationError(401, 'AUTHENTICATION_REQUIRED', AUTHENTICATION_REQUIRED_MESSAGE);
            }
            if (cookie.kind === 'invalid' || !/^[A-Za-z0-9_-]{43}$/u.test(cookie.value)) {
                this.invalidRefresh();
            }
            const token = await this.repository.findRefreshCredential(this.crypto.hashOpaqueCredential(cookie.value));
            if (token === null || token.rotatedAt !== null || token.revokedAt !== null) {
                this.invalidRefresh();
            }
            if (token.expiresAt <= now || token.session.expiresAt <= now) {
                throw new AuthenticationError(401, 'REFRESH_TOKEN_EXPIRED', REFRESH_TOKEN_EXPIRED_MESSAGE);
            }
            const authentication = this.toCurrentAuthentication(token.session, now);
            const csrfToken = this.crypto.recoverCsrfToken(authentication.sessionId, authentication.csrfTokenHash);
            if (csrfToken === null)
                throw new Error('Session CSRF key is unavailable.');
            return { csrfToken, authentication };
        }
        async authenticateSession(sessionId, now = new Date()) {
            const session = await this.repository.findCurrentSession(sessionId);
            if (session === null) {
                throw new AuthenticationError(401, 'AUTHENTICATION_REQUIRED', AUTHENTICATION_REQUIRED_MESSAGE);
            }
            return this.toCurrentAuthentication(session, now);
        }
        recoverCsrfToken(authentication) {
            const csrfToken = this.crypto.recoverCsrfToken(authentication.sessionId, authentication.csrfTokenHash);
            if (csrfToken === null)
                throw new Error('Session CSRF key is unavailable.');
            return csrfToken;
        }
        validateCurrentSession(session, now = new Date()) {
            return this.toCurrentAuthentication(session, now);
        }
        toCurrentAuthentication(session, now) {
            if (session.revokedAt !== null || session.expiresAt <= now) {
                throw new AuthenticationError(401, 'AUTHENTICATION_REQUIRED', AUTHENTICATION_REQUIRED_MESSAGE);
            }
            if (session.adminUser.disabledAt !== null) {
                throw new AuthenticationError(401, 'ACCOUNT_DISABLED', ACCOUNT_DISABLED_MESSAGE);
            }
            // تا پیاده‌سازی flow ورود OTP، session بدون profile قدیمی fail-closed می‌ماند.
            if (session.adminUser.email === null || session.adminUser.displayName === null) {
                throw new AuthenticationError(401, 'AUTHENTICATION_REQUIRED', AUTHENTICATION_REQUIRED_MESSAGE);
            }
            const roles = [...new Set(session.adminUser.roles.map(({ role }) => role.code))].sort();
            const permissions = [
                ...new Set(session.adminUser.roles.flatMap(({ role }) => role.permissions.map(({ permission }) => permission.code))),
            ].sort();
            if (!permissions.includes('admin.access')) {
                throw new AuthenticationError(403, 'INSUFFICIENT_PERMISSION', INSUFFICIENT_PERMISSION_MESSAGE);
            }
            return {
                sessionId: session.id,
                sessionExpiresAt: session.expiresAt,
                csrfTokenHash: Uint8Array.from(session.csrfTokenHash),
                admin: {
                    id: session.adminUser.id,
                    email: session.adminUser.email,
                    displayName: session.adminUser.displayName,
                },
                roles,
                permissions,
            };
        }
        hasExactKeys(value, expected) {
            const keys = Object.keys(value).sort();
            return keys.length === expected.length && keys.every((key, index) => key === expected[index]);
        }
        invalidAccess() {
            throw new AuthenticationError(401, 'INVALID_ACCESS_TOKEN', INVALID_ACCESS_TOKEN_MESSAGE);
        }
        invalidRefresh() {
            throw new AuthenticationError(401, 'REFRESH_TOKEN_INVALID', REFRESH_TOKEN_INVALID_MESSAGE);
        }
    };
    return ProtectedAuthenticationService = _classThis;
})();
export { ProtectedAuthenticationService };
