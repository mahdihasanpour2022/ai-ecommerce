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
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AUTH_RATE_LIMITED_MESSAGE, OTP_VERIFICATION_IP_LIMIT, } from './customer-authentication.constants.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
let OtpVerificationSecurity = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var OtpVerificationSecurity = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            OtpVerificationSecurity = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        failures = new Map();
        // ظرفیت تلاش ناموفق را رزرو می‌کند تا درخواست‌های هم‌زمان از سقف عبور نکنند.
        reserve(request, now = Date.now()) {
            const key = request.socket.remoteAddress ?? 'unknown';
            const bucket = this.current(key, now);
            const timestamps = [...bucket.committed, ...bucket.pending.values()].sort((left, right) => left - right);
            if (timestamps.length >= OTP_VERIFICATION_IP_LIMIT) {
                const oldest = timestamps[0];
                if (oldest === undefined)
                    throw new Error('OTP verification throttle state is invalid.');
                throw new CustomerAuthenticationError(429, 'AUTH_RATE_LIMITED', AUTH_RATE_LIMITED_MESSAGE, Math.max(1, Math.ceil((oldest + 15 * 60_000 - now) / 1000)));
            }
            const id = randomUUID();
            bucket.pending.set(id, now);
            this.failures.set(key, bucket);
            return { key, id };
        }
        commitFailure(reservation, now = Date.now()) {
            const bucket = this.failures.get(reservation.key);
            if (bucket === undefined || !bucket.pending.delete(reservation.id))
                return;
            bucket.committed.push(now);
        }
        release(reservation) {
            const bucket = this.failures.get(reservation.key);
            if (bucket === undefined)
                return;
            bucket.pending.delete(reservation.id);
            if (bucket.committed.length === 0 && bucket.pending.size === 0) {
                this.failures.delete(reservation.key);
            }
        }
        resetForTests() {
            this.failures.clear();
        }
        current(key, now) {
            const cutoff = now - 15 * 60_000;
            const bucket = this.failures.get(key) ?? { committed: [], pending: new Map() };
            bucket.committed = bucket.committed.filter((timestamp) => timestamp > cutoff);
            for (const [id, timestamp] of bucket.pending) {
                if (timestamp <= cutoff)
                    bucket.pending.delete(id);
            }
            return bucket;
        }
    };
    return OtpVerificationSecurity = _classThis;
})();
export { OtpVerificationSecurity };
