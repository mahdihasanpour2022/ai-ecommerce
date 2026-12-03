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
import { AuthenticationError } from './authentication.errors.js';
import { INVALID_REQUEST_MESSAGE, RATE_LIMITED_MESSAGE } from './authentication.constants.js';
let LoginSecurity = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var LoginSecurity = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            LoginSecurity = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        environment;
        ipBuckets = new Map();
        refreshIpBuckets = new Map();
        constructor(environment) {
            this.environment = environment;
        }
        assertRequestBoundary(request) {
            const fetchSite = request.headers['sec-fetch-site'];
            if (fetchSite === 'cross-site') {
                throw new AuthenticationError(403, 'ORIGIN_NOT_ALLOWED', INVALID_REQUEST_MESSAGE);
            }
            const origin = this.singleHeader(request.headers.origin);
            const referer = this.singleHeader(request.headers.referer);
            let candidate = origin;
            if (candidate === undefined && referer !== undefined) {
                try {
                    candidate = new URL(referer).origin;
                }
                catch {
                    throw new AuthenticationError(403, 'ORIGIN_NOT_ALLOWED', INVALID_REQUEST_MESSAGE);
                }
            }
            if (candidate === undefined ||
                !this.environment.authentication.corsAllowedOrigins.has(candidate)) {
                throw new AuthenticationError(403, 'ORIGIN_NOT_ALLOWED', INVALID_REQUEST_MESSAGE);
            }
        }
        consumeIpAttempt(request, now = Date.now()) {
            this.consumeIpBucket(this.ipBuckets, request, this.environment.authentication.loginWindowSeconds, this.environment.authentication.loginIpLimit, now);
        }
        consumeRefreshIpAttempt(request, now = Date.now()) {
            this.consumeIpBucket(this.refreshIpBuckets, request, 60, this.environment.authentication.refreshIpLimitPerMinute, now);
        }
        consumeIpBucket(buckets, request, windowSeconds, limit, now) {
            const key = request.socket.remoteAddress ?? 'unknown';
            const windowMilliseconds = windowSeconds * 1000;
            const existing = buckets.get(key);
            const bucket = existing === undefined || now - existing.windowStartedAt >= windowMilliseconds
                ? { count: 0, windowStartedAt: now }
                : existing;
            if (bucket.count >= limit) {
                const retryAfter = Math.max(1, Math.ceil((bucket.windowStartedAt + windowMilliseconds - now) / 1000));
                throw new AuthenticationError(429, 'AUTH_RATE_LIMITED', RATE_LIMITED_MESSAGE, retryAfter);
            }
            bucket.count += 1;
            buckets.set(key, bucket);
        }
        resetForTests() {
            this.ipBuckets.clear();
            this.refreshIpBuckets.clear();
        }
        singleHeader(value) {
            if (Array.isArray(value)) {
                throw new AuthenticationError(403, 'ORIGIN_NOT_ALLOWED', INVALID_REQUEST_MESSAGE);
            }
            return value;
        }
    };
    return LoginSecurity = _classThis;
})();
export { LoginSecurity };
