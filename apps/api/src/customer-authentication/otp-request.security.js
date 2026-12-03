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
import { AUTH_RATE_LIMITED_MESSAGE, OTP_IP_LIMIT_15_MINUTES, OTP_IP_LIMIT_24_HOURS, } from './customer-authentication.constants.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
let OtpRequestSecurity = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var OtpRequestSecurity = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            OtpRequestSecurity = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        buckets = new Map();
        // یک ظرفیت IP را پیش از ارسال رزرو می‌کند تا درخواست‌های هم‌زمان از سقف عبور نکنند.
        reserve(request, now = Date.now()) {
            const key = request.socket.remoteAddress ?? 'unknown';
            const bucket = this.buckets.get(key) ?? { accepted: [], pending: new Map() };
            this.prune(bucket, now);
            const timestamps = [...bucket.accepted, ...bucket.pending.values()];
            const retryAfterSeconds = this.retryAfter(timestamps, now);
            if (retryAfterSeconds !== null) {
                throw new CustomerAuthenticationError(429, 'AUTH_RATE_LIMITED', AUTH_RATE_LIMITED_MESSAGE, retryAfterSeconds);
            }
            const id = randomUUID();
            bucket.pending.set(id, now);
            this.buckets.set(key, bucket);
            return { key, id };
        }
        // فقط ارسال پذیرفته‌شده یا مبهم را در پنجره محدودسازی قطعی می‌کند.
        commit(reservation, now = Date.now()) {
            const bucket = this.buckets.get(reservation.key);
            if (bucket === undefined || !bucket.pending.delete(reservation.id))
                return;
            bucket.accepted.push(now);
            this.prune(bucket, now);
        }
        release(reservation) {
            const bucket = this.buckets.get(reservation.key);
            if (bucket === undefined)
                return;
            bucket.pending.delete(reservation.id);
            if (bucket.accepted.length === 0 && bucket.pending.size === 0) {
                this.buckets.delete(reservation.key);
            }
        }
        resetForTests() {
            this.buckets.clear();
        }
        retryAfter(timestamps, now) {
            const windows = [
                { milliseconds: 15 * 60_000, limit: OTP_IP_LIMIT_15_MINUTES },
                { milliseconds: 24 * 60 * 60_000, limit: OTP_IP_LIMIT_24_HOURS },
            ];
            let retryAfter = 0;
            for (const window of windows) {
                const inWindow = timestamps
                    .filter((timestamp) => now - timestamp < window.milliseconds)
                    .sort((left, right) => left - right);
                if (inWindow.length >= window.limit) {
                    const oldest = inWindow[0];
                    if (oldest !== undefined) {
                        retryAfter = Math.max(retryAfter, Math.ceil((oldest + window.milliseconds - now) / 1000));
                    }
                }
            }
            return retryAfter > 0 ? retryAfter : null;
        }
        prune(bucket, now) {
            const cutoff = now - 24 * 60 * 60_000;
            bucket.accepted = bucket.accepted.filter((timestamp) => timestamp > cutoff);
            for (const [id, timestamp] of bucket.pending) {
                if (timestamp <= cutoff)
                    bucket.pending.delete(id);
            }
        }
    };
    return OtpRequestSecurity = _classThis;
})();
export { OtpRequestSecurity };
