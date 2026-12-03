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
import { OTP_MAX_FAILED_ATTEMPTS, REGISTRATION_GRANT_LIFETIME_SECONDS, } from './customer-authentication.constants.js';
let OtpVerificationRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var OtpVerificationRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            OtpVerificationRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        otpCrypto;
        sessionCrypto;
        constructor(prisma, otpCrypto, sessionCrypto) {
            this.prisma = prisma;
            this.otpCrypto = otpCrypto;
            this.sessionCrypto = sessionCrypto;
        }
        // قفل چالش، شمارش خطا، مصرف کد و ایجاد خروجی بعدی را در یک تراکنش انجام می‌دهد.
        async verify(flowTokenHash, code, validFormat, now = new Date()) {
            return this.prisma.$transaction(async (transaction) => {
                const locked = await transaction.$queryRaw `
        SELECT id
        FROM customer_otp_challenges
        WHERE flow_token_hash = ${flowTokenHash}
        FOR UPDATE
      `;
                if (locked[0] === undefined)
                    return { kind: 'flow_invalid' };
                const challenge = await transaction.customerOtpChallenge.findUnique({
                    where: { flowTokenHash },
                });
                if (challenge === null ||
                    challenge.verifiedAt !== null ||
                    challenge.invalidatedAt !== null ||
                    (challenge.deliveryStatus !== 'ACCEPTED' && challenge.deliveryStatus !== 'UNKNOWN')) {
                    return { kind: 'flow_invalid' };
                }
                if (challenge.expiresAt <= now) {
                    await transaction.customerOtpChallenge.update({
                        where: { id: challenge.id },
                        data: { invalidatedAt: now, updatedAt: now },
                    });
                    return { kind: 'expired' };
                }
                if (challenge.failedAttemptCount >= OTP_MAX_FAILED_ATTEMPTS) {
                    await transaction.customerOtpChallenge.update({
                        where: { id: challenge.id },
                        data: { invalidatedAt: now, updatedAt: now },
                    });
                    return { kind: 'attempts_exceeded' };
                }
                const matches = this.otpCrypto.verifyOtp(challenge.id, challenge.mobile, code, challenge.otpDigest);
                if (!validFormat || !matches) {
                    const failedAttemptCount = challenge.failedAttemptCount + 1;
                    const terminal = failedAttemptCount >= OTP_MAX_FAILED_ATTEMPTS;
                    await transaction.customerOtpChallenge.update({
                        where: { id: challenge.id },
                        data: {
                            failedAttemptCount,
                            invalidatedAt: terminal ? now : null,
                            updatedAt: now,
                        },
                    });
                    return terminal
                        ? { kind: 'attempts_exceeded' }
                        : { kind: 'invalid_code' };
                }
                const customerRows = await transaction.$queryRaw `
        SELECT id
        FROM customers
        WHERE mobile = ${challenge.mobile}
        FOR UPDATE
      `;
                const customer = customerRows[0] === undefined
                    ? null
                    : await transaction.customer.findUnique({ where: { mobile: challenge.mobile } });
                await transaction.customerOtpChallenge.update({
                    where: { id: challenge.id },
                    data: { verifiedAt: now, updatedAt: now },
                });
                if (customer === null) {
                    const grant = this.otpCrypto.registrationGrant();
                    const expiresAt = new Date(now.getTime() + REGISTRATION_GRANT_LIFETIME_SECONDS * 1000);
                    await transaction.customerRegistrationGrant.create({
                        data: {
                            id: grant.id,
                            challengeId: challenge.id,
                            flowTokenHash: grant.tokenHash,
                            expiresAt,
                            createdAt: now,
                            updatedAt: now,
                        },
                    });
                    return { kind: 'registration_required', flowToken: grant.token, expiresAt };
                }
                if (customer.disabledAt !== null)
                    return { kind: 'account_disabled' };
                const credentials = await this.sessionCrypto.issue(customer.id, now);
                await transaction.customer.update({
                    where: { id: customer.id },
                    data: { lastLoginAt: now, updatedAt: now },
                });
                await transaction.customerAuthSession.create({
                    data: {
                        id: credentials.sessionId,
                        customerId: customer.id,
                        csrfTokenHash: credentials.csrfTokenHash,
                        expiresAt: credentials.sessionExpiresAt,
                        lastUsedAt: now,
                        createdAt: now,
                        updatedAt: now,
                        refreshThrottle: { create: { windowStartedAt: null, attemptCount: 0 } },
                        refreshTokens: {
                            create: {
                                tokenHash: credentials.refreshTokenHash,
                                expiresAt: credentials.sessionExpiresAt,
                                createdAt: now,
                            },
                        },
                    },
                });
                return {
                    kind: 'authenticated',
                    customer: {
                        id: customer.id,
                        mobile: customer.mobile,
                        firstName: customer.firstName,
                        lastName: customer.lastName,
                    },
                    credentials,
                };
            });
        }
    };
    return OtpVerificationRepository = _classThis;
})();
export { OtpVerificationRepository };
