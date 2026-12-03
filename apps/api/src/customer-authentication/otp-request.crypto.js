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
import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual, } from 'node:crypto';
import { Injectable } from '@nestjs/common';
let OtpRequestCrypto = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var OtpRequestCrypto = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            OtpRequestCrypto = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        environment;
        constructor(environment) {
            this.environment = environment;
        }
        // کد خام فقط در حافظه ساخته می‌شود و برای ذخیره‌سازی به digest وابسته به چالش تبدیل می‌شود.
        issue(mobile) {
            const challengeId = randomUUID();
            const clientReferenceId = randomUUID();
            const code = String(randomInt(100_000, 1_000_000));
            const flowToken = randomBytes(32).toString('base64url');
            return {
                challengeId,
                clientReferenceId,
                code,
                flowToken,
                flowTokenHash: this.flowTokenHash(flowToken),
                mobileKey: Uint8Array.from(createHmac('sha256', this.environment.customerAuthentication.mobileThrottleHmacKey)
                    .update(`customer-mobile:v1:${mobile}`)
                    .digest()),
                otpDigest: this.otpDigest(challengeId, mobile, code),
            };
        }
        flowTokenHash(flowToken) {
            return Uint8Array.from(createHash('sha256').update(flowToken, 'utf8').digest());
        }
        // مقایسه digest با طول ثابت انجام می‌شود تا نتیجه از زمان اجرا قابل استنباط نباشد.
        verifyOtp(challengeId, mobile, code, storedDigest) {
            const candidate = this.otpDigest(challengeId, mobile, code);
            return storedDigest.length === candidate.length && timingSafeEqual(storedDigest, candidate);
        }
        registrationGrant() {
            const token = randomBytes(32).toString('base64url');
            return { id: randomUUID(), token, tokenHash: this.flowTokenHash(token) };
        }
        otpDigest(challengeId, mobile, code) {
            return Uint8Array.from(createHmac('sha256', this.environment.customerAuthentication.otpHmacKey)
                .update(`customer-otp:v1:${challengeId}:${mobile}:${code}`)
                .digest());
        }
    };
    return OtpRequestCrypto = _classThis;
})();
export { OtpRequestCrypto };
