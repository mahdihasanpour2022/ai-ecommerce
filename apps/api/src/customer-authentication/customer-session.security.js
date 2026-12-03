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
import { AUTH_RATE_LIMITED_MESSAGE, CUSTOMER_CSRF_VALIDATION_FAILED_MESSAGE, } from './customer-authentication.constants.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
let CustomerSessionSecurity = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var CustomerSessionSecurity = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CustomerSessionSecurity = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        requestBoundary;
        crypto;
        environment;
        refreshIpBuckets = new Map();
        constructor(requestBoundary, crypto, environment) {
            this.requestBoundary = requestBoundary;
            this.crypto = crypto;
            this.environment = environment;
        }
        assertRequestBoundary(request) {
            this.requestBoundary.assertRequestBoundary(request);
        }
        // درخواست ناامن را هم به مبدأ مجاز و هم به CSRF همان نشست مقید می‌کند.
        assertCsrf(request, storedHash) {
            try {
                this.assertRequestBoundary(request);
            }
            catch {
                this.invalidCsrf();
            }
            const header = request.headers['x-csrf-token'];
            if (typeof header !== 'string' || !this.crypto.verifyCsrfToken(header, storedHash)) {
                this.invalidCsrf();
            }
        }
        // سقف refresh مشتری را مستقل از نشست‌ها و تلاش‌های ادمین اعمال می‌کند.
        consumeRefreshIpAttempt(request, now = Date.now()) {
            const key = request.socket.remoteAddress ?? 'unknown';
            const existing = this.refreshIpBuckets.get(key);
            const bucket = existing === undefined || now - existing.windowStartedAt >= 60_000
                ? { count: 0, windowStartedAt: now }
                : existing;
            if (bucket.count >= this.environment.authentication.refreshIpLimitPerMinute) {
                throw new CustomerAuthenticationError(429, 'AUTH_RATE_LIMITED', AUTH_RATE_LIMITED_MESSAGE, Math.max(1, Math.ceil((bucket.windowStartedAt + 60_000 - now) / 1000)));
            }
            bucket.count += 1;
            this.refreshIpBuckets.set(key, bucket);
        }
        resetForTests() {
            this.refreshIpBuckets.clear();
        }
        invalidCsrf() {
            throw new CustomerAuthenticationError(403, 'CSRF_VALIDATION_FAILED', CUSTOMER_CSRF_VALIDATION_FAILED_MESSAGE);
        }
    };
    return CustomerSessionSecurity = _classThis;
})();
export { CustomerSessionSecurity };
