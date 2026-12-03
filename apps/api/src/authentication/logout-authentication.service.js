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
import { AUTHENTICATION_REQUIRED_MESSAGE, CSRF_VALIDATION_FAILED_MESSAGE, REFRESH_COOKIE_NAME, REFRESH_TOKEN_INVALID_MESSAGE, } from './authentication.constants.js';
import { AuthenticationError } from './authentication.errors.js';
import { readCookie } from './cookie.js';
let LogoutAuthenticationService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var LogoutAuthenticationService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            LogoutAuthenticationService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        crypto;
        csrf;
        security;
        logger = new Logger(LogoutAuthenticationService.name);
        constructor(repository, crypto, csrf, security) {
            this.repository = repository;
            this.crypto = crypto;
            this.csrf = csrf;
            this.security = security;
        }
        async logout(request, now = new Date()) {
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
            if (token === null)
                this.invalidRefresh();
            this.csrf.assertUnsafeRequest(request, token.session.csrfTokenHash);
            const revoked = await this.repository.logoutKnownSession(tokenHash, token.sessionId, now);
            if (!revoked)
                this.invalidRefresh();
            this.logger.log({ event: 'authentication.session.logged_out', sessionId: token.sessionId });
        }
        invalidRefresh() {
            throw new AuthenticationError(401, 'REFRESH_TOKEN_INVALID', REFRESH_TOKEN_INVALID_MESSAGE);
        }
    };
    return LogoutAuthenticationService = _classThis;
})();
export { LogoutAuthenticationService };
