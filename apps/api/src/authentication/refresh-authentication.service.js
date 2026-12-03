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
import { Injectable, Logger } from '@nestjs/common';
import { ACCOUNT_DISABLED_MESSAGE, AUTHENTICATION_REQUIRED_MESSAGE, CSRF_VALIDATION_FAILED_MESSAGE, RATE_LIMITED_MESSAGE, REFRESH_COOKIE_NAME, REFRESH_TOKEN_EXPIRED_MESSAGE, REFRESH_TOKEN_INVALID_MESSAGE, REFRESH_TOKEN_REUSED_MESSAGE, INSUFFICIENT_PERMISSION_MESSAGE, } from './authentication.constants.js';
import { AuthenticationError } from './authentication.errors.js';
import { readCookie } from './cookie.js';
let RefreshAuthenticationService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var RefreshAuthenticationService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            RefreshAuthenticationService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        crypto;
        currentAuthentication;
        csrf;
        security;
        logger = new Logger(RefreshAuthenticationService.name);
        constructor(repository, crypto, currentAuthentication, csrf, security) {
            this.repository = repository;
            this.crypto = crypto;
            this.currentAuthentication = currentAuthentication;
            this.csrf = csrf;
            this.security = security;
        }
        async refresh(request, now = new Date()) {
            return this.execute(request, now, true);
        }
        async refreshForBootstrap(request, now = new Date()) {
            return this.execute(request, now, false);
        }
        async execute(request, now, requireCsrf) {
            try {
                this.security.assertRequestBoundary(request);
            }
            catch {
                throw new AuthenticationError(403, 'CSRF_VALIDATION_FAILED', CSRF_VALIDATION_FAILED_MESSAGE);
            }
            const cookie = readCookie(request, REFRESH_COOKIE_NAME);
            if (cookie.kind === 'missing') {
                throw new AuthenticationError(401, 'AUTHENTICATION_REQUIRED', AUTHENTICATION_REQUIRED_MESSAGE);
            }
            if (cookie.kind === 'invalid' || !/^[A-Za-z0-9_-]{43}$/u.test(cookie.value)) {
                this.invalidRefresh();
            }
            const tokenHash = this.crypto.hashOpaqueCredential(cookie.value);
            const token = await this.repository.findRefreshCredential(tokenHash);
            if (token === null || token.revokedAt !== null)
                this.invalidRefresh();
            if (token.expiresAt <= now || token.session.expiresAt <= now) {
                throw new AuthenticationError(401, 'REFRESH_TOKEN_EXPIRED', REFRESH_TOKEN_EXPIRED_MESSAGE);
            }
            const authentication = this.currentAuthentication.validateCurrentSession(token.session, now);
            if (requireCsrf)
                this.csrf.assertUnsafeRequest(request, authentication.csrfTokenHash);
            this.security.consumeRefreshIpAttempt(request, now.getTime());
            const candidate = await this.crypto.issueRefreshCredentials(authentication.admin.id, authentication.sessionId, token.session.expiresAt, now);
            const decision = await this.repository.rotateOrRecoverRefresh(tokenHash, authentication.sessionId, authentication.admin.id, candidate, now);
            switch (decision.kind) {
                case 'rotated':
                    return {
                        accessToken: candidate.accessToken,
                        accessExpiresAt: candidate.accessExpiresAt,
                        refreshToken: candidate.refreshToken,
                        sessionExpiresAt: token.session.expiresAt,
                        authentication,
                    };
                case 'recovered': {
                    let refreshToken;
                    try {
                        refreshToken = this.crypto.decryptRefreshToken(authentication.sessionId, decision.tokenId, decision.envelope);
                        if (!this.crypto.verifyOpaqueCredential(refreshToken, decision.tokenHash)) {
                            throw new Error('Recovered credential does not match the current token.');
                        }
                    }
                    catch {
                        await this.repository.revokeSessionForRefreshReuse(authentication.sessionId, now);
                        this.logReuse(authentication.sessionId);
                        this.reusedRefresh();
                    }
                    this.logger.log({
                        event: 'authentication.refresh.recovered',
                        sessionId: authentication.sessionId,
                    });
                    return {
                        accessToken: candidate.accessToken,
                        accessExpiresAt: candidate.accessExpiresAt,
                        refreshToken,
                        sessionExpiresAt: token.session.expiresAt,
                        authentication,
                    };
                }
                case 'reused':
                    this.logReuse(decision.sessionId);
                    return this.reusedRefresh();
                case 'expired':
                    throw new AuthenticationError(401, 'REFRESH_TOKEN_EXPIRED', REFRESH_TOKEN_EXPIRED_MESSAGE);
                case 'authentication_required':
                    throw new AuthenticationError(401, 'AUTHENTICATION_REQUIRED', AUTHENTICATION_REQUIRED_MESSAGE);
                case 'account_disabled':
                    throw new AuthenticationError(401, 'ACCOUNT_DISABLED', ACCOUNT_DISABLED_MESSAGE);
                case 'insufficient_permission':
                    throw new AuthenticationError(403, 'INSUFFICIENT_PERMISSION', INSUFFICIENT_PERMISSION_MESSAGE);
                case 'throttled':
                    throw new AuthenticationError(429, 'AUTH_RATE_LIMITED', RATE_LIMITED_MESSAGE, decision.retryAfterSeconds);
                case 'invalid':
                    return this.invalidRefresh();
            }
        }
        invalidRefresh() {
            throw new AuthenticationError(401, 'REFRESH_TOKEN_INVALID', REFRESH_TOKEN_INVALID_MESSAGE);
        }
        reusedRefresh() {
            throw new AuthenticationError(401, 'REFRESH_TOKEN_REUSED', REFRESH_TOKEN_REUSED_MESSAGE);
        }
        logReuse(sessionId) {
            this.logger.warn({ event: 'authentication.refresh.reused', sessionId });
        }
    };
    return RefreshAuthenticationService = _classThis;
})();
export { RefreshAuthenticationService };
