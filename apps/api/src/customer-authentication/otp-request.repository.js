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
import { CustomerOtpDeliveryStatus } from '../generated/prisma/enums.js';
import { AUTH_RATE_LIMITED_MESSAGE, OTP_MOBILE_LIMIT_15_MINUTES, OTP_MOBILE_LIMIT_24_HOURS, OTP_RESEND_NOT_READY_MESSAGE, } from './customer-authentication.constants.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
let OtpRequestRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var OtpRequestRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            OtpRequestRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        // قفل اختصاصی موبایل، cooldown، سقف‌های زمانی و جایگزینی چالش را اتمیک می‌کند.
        async prepare(command) {
            await this.prisma.$transaction(async (transaction) => {
                await transaction.customerOtpMobileThrottle.upsert({
                    where: { mobileKey: command.mobileKey },
                    create: { mobileKey: command.mobileKey, updatedAt: command.now },
                    update: { updatedAt: command.now },
                });
                await transaction.$queryRaw `
        SELECT mobile_key
        FROM customer_otp_mobile_throttles
        WHERE mobile_key = ${command.mobileKey}
        FOR UPDATE
      `;
                const active = await transaction.customerOtpChallenge.findFirst({
                    where: { mobile: command.mobile, verifiedAt: null, invalidatedAt: null },
                    orderBy: { createdAt: 'desc' },
                });
                if (active !== null && command.now < active.resendAvailableAt) {
                    const retryAfter = Math.max(1, Math.ceil((active.resendAvailableAt.getTime() - command.now.getTime()) / 1000));
                    throw new CustomerAuthenticationError(429, 'OTP_RESEND_NOT_READY', OTP_RESEND_NOT_READY_MESSAGE, retryAfter);
                }
                if (active !== null) {
                    await transaction.customerOtpChallenge.update({
                        where: { id: active.id },
                        data: { invalidatedAt: command.now },
                    });
                }
                const dayCutoff = new Date(command.now.getTime() - 24 * 60 * 60_000);
                const timestamps = await transaction.$queryRaw `
        SELECT created_at
        FROM customer_otp_challenges
        WHERE mobile = ${command.mobile}
          AND delivery_status <> 'FAILED'::customer_otp_delivery_status
          AND created_at >= ${dayCutoff}
        ORDER BY created_at ASC
      `;
                const retryAfter = this.mobileRetryAfter(timestamps, command.now);
                if (retryAfter !== null) {
                    throw new CustomerAuthenticationError(429, 'AUTH_RATE_LIMITED', AUTH_RATE_LIMITED_MESSAGE, retryAfter);
                }
                await transaction.customerOtpChallenge.create({
                    data: {
                        id: command.challengeId,
                        clientReferenceId: command.clientReferenceId,
                        flowTokenHash: command.flowTokenHash,
                        mobile: command.mobile,
                        otpDigest: command.otpDigest,
                        expiresAt: command.expiresAt,
                        resendAvailableAt: command.resendAvailableAt,
                        createdAt: command.now,
                        updatedAt: command.now,
                    },
                });
            });
        }
        // نتیجه provider را بدون امکان بازنویسی یک وضعیت نهایی ثبت می‌کند.
        async reconcile(challengeId, status, now) {
            const deliveryStatus = status === 'REJECTED'
                ? CustomerOtpDeliveryStatus.FAILED
                : CustomerOtpDeliveryStatus[status];
            const updated = await this.prisma.customerOtpChallenge.updateMany({
                where: {
                    id: challengeId,
                    deliveryStatus: CustomerOtpDeliveryStatus.PENDING,
                    verifiedAt: null,
                    invalidatedAt: null,
                },
                data: {
                    deliveryStatus,
                    ...(status === 'REJECTED' ? { invalidatedAt: now } : {}),
                    updatedAt: now,
                },
            });
            if (updated.count !== 1)
                throw new Error('OTP challenge delivery state was not reconcilable.');
        }
        mobileRetryAfter(rows, now) {
            const windows = [
                { milliseconds: 15 * 60_000, limit: OTP_MOBILE_LIMIT_15_MINUTES },
                { milliseconds: 24 * 60 * 60_000, limit: OTP_MOBILE_LIMIT_24_HOURS },
            ];
            let retryAfter = 0;
            for (const window of windows) {
                const inWindow = rows.filter((row) => now.getTime() - row.created_at.getTime() < window.milliseconds);
                if (inWindow.length >= window.limit) {
                    const oldest = inWindow[0];
                    if (oldest !== undefined) {
                        retryAfter = Math.max(retryAfter, Math.ceil((oldest.created_at.getTime() + window.milliseconds - now.getTime()) / 1000));
                    }
                }
            }
            return retryAfter > 0 ? retryAfter : null;
        }
    };
    return OtpRequestRepository = _classThis;
})();
export { OtpRequestRepository };
