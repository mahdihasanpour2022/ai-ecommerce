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
let CustomerSessionRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var CustomerSessionRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CustomerSessionRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        environment;
        constructor(prisma, environment) {
            this.prisma = prisma;
            this.environment = environment;
        }
        async findSession(sessionId) {
            return this.prisma.customerAuthSession.findUnique({
                where: { id: sessionId },
                select: this.sessionSelection(),
            });
        }
        async findRefresh(tokenHash) {
            return this.prisma.customerRefreshToken.findUnique({
                where: { tokenHash },
                select: {
                    id: true,
                    sessionId: true,
                    expiresAt: true,
                    rotatedAt: true,
                    revokedAt: true,
                    replacedByTokenId: true,
                    session: { select: this.sessionSelection() },
                },
            });
        }
        // قفل مشتری، نشست، throttle و refresh مانع دو rotation مستقل و مصرف دوباره خارج از grace می‌شود.
        async rotateOrRecover(tokenHash, expectedSessionId, expectedCustomerId, candidate, now) {
            const config = this.environment.authentication;
            return this.prisma.$transaction(async (transaction) => {
                const customers = await transaction.$queryRaw `
        SELECT id FROM customers
        WHERE id = CAST(${expectedCustomerId} AS uuid)
        FOR UPDATE
      `;
                if (customers[0] === undefined)
                    return { kind: 'invalid' };
                const sessions = await transaction.$queryRaw `
        SELECT id FROM customer_auth_sessions
        WHERE id = CAST(${expectedSessionId} AS uuid)
          AND customer_id = CAST(${expectedCustomerId} AS uuid)
        FOR UPDATE
      `;
                if (sessions[0] === undefined)
                    return { kind: 'invalid' };
                const tokens = await transaction.$queryRaw `
        SELECT id FROM customer_refresh_tokens
        WHERE token_hash = ${tokenHash}
        FOR UPDATE
      `;
                if (tokens[0] === undefined)
                    return { kind: 'invalid' };
                const token = await transaction.customerRefreshToken.findUnique({
                    where: { tokenHash },
                    select: {
                        id: true,
                        sessionId: true,
                        expiresAt: true,
                        rotatedAt: true,
                        revokedAt: true,
                        replacedByTokenId: true,
                        session: { select: this.sessionSelection() },
                    },
                });
                if (token === null || token.sessionId !== expectedSessionId) {
                    return { kind: 'invalid' };
                }
                if (token.revokedAt !== null)
                    return { kind: 'invalid' };
                if (token.session.revokedAt !== null)
                    return { kind: 'authentication_required' };
                if (token.expiresAt <= now || token.session.expiresAt <= now) {
                    return { kind: 'expired' };
                }
                if (token.session.customer.disabledAt !== null) {
                    return { kind: 'account_disabled' };
                }
                const throttleRows = await transaction.$queryRaw `
        SELECT
          window_started_at AS "windowStartedAt",
          attempt_count AS "attemptCount"
        FROM customer_auth_session_refresh_throttles
        WHERE session_id = CAST(${expectedSessionId} AS uuid)
        FOR UPDATE
      `;
                const throttle = throttleRows[0];
                if (throttle === undefined)
                    throw new Error('Customer refresh throttle is unavailable.');
                const windowExpired = throttle.windowStartedAt === null ||
                    now.getTime() - throttle.windowStartedAt.getTime() >= 60_000;
                if (!windowExpired && throttle.attemptCount >= config.refreshSessionLimitPerMinute) {
                    return {
                        kind: 'throttled',
                        retryAfterSeconds: Math.max(1, Math.ceil((throttle.windowStartedAt.getTime() + 60_000 - now.getTime()) / 1000)),
                    };
                }
                await transaction.customerAuthSessionRefreshThrottle.update({
                    where: { sessionId: expectedSessionId },
                    data: {
                        windowStartedAt: windowExpired ? now : throttle.windowStartedAt,
                        attemptCount: windowExpired ? 1 : throttle.attemptCount + 1,
                    },
                });
                if (token.rotatedAt === null) {
                    await transaction.customerRefreshToken.update({
                        where: { id: token.id },
                        data: {
                            rotatedAt: now,
                            recoveryCiphertext: null,
                            recoveryNonce: null,
                            recoveryAuthTag: null,
                            recoveryKeyId: null,
                            recoveryExpiresAt: null,
                        },
                    });
                    await transaction.customerRefreshToken.create({
                        data: {
                            id: candidate.tokenId,
                            sessionId: expectedSessionId,
                            tokenHash: candidate.refreshTokenHash,
                            expiresAt: token.session.expiresAt,
                            recoveryCiphertext: candidate.recovery.ciphertext,
                            recoveryNonce: candidate.recovery.nonce,
                            recoveryAuthTag: candidate.recovery.authTag,
                            recoveryKeyId: candidate.recovery.keyId,
                            recoveryExpiresAt: candidate.recovery.expiresAt,
                            createdAt: now,
                        },
                    });
                    await transaction.customerRefreshToken.update({
                        where: { id: token.id },
                        data: { replacedByTokenId: candidate.tokenId },
                    });
                    await transaction.customerAuthSession.update({
                        where: { id: expectedSessionId },
                        data: { lastUsedAt: now, updatedAt: now },
                    });
                    return { kind: 'rotated' };
                }
                const withinGrace = now.getTime() - token.rotatedAt.getTime() <= config.refreshReuseGraceSeconds * 1000;
                const replacement = token.replacedByTokenId === null
                    ? null
                    : await transaction.customerRefreshToken.findUnique({
                        where: {
                            id_sessionId: { id: token.replacedByTokenId, sessionId: expectedSessionId },
                        },
                        select: {
                            id: true,
                            tokenHash: true,
                            rotatedAt: true,
                            revokedAt: true,
                            expiresAt: true,
                            recoveryCiphertext: true,
                            recoveryNonce: true,
                            recoveryAuthTag: true,
                            recoveryKeyId: true,
                            recoveryExpiresAt: true,
                        },
                    });
                if (withinGrace &&
                    replacement !== null &&
                    replacement.rotatedAt === null &&
                    replacement.revokedAt === null &&
                    replacement.expiresAt > now &&
                    replacement.recoveryCiphertext !== null &&
                    replacement.recoveryNonce !== null &&
                    replacement.recoveryAuthTag !== null &&
                    replacement.recoveryKeyId !== null &&
                    replacement.recoveryExpiresAt !== null &&
                    replacement.recoveryExpiresAt > now) {
                    return {
                        kind: 'recovered',
                        tokenId: replacement.id,
                        tokenHash: replacement.tokenHash,
                        envelope: {
                            ciphertext: replacement.recoveryCiphertext,
                            nonce: replacement.recoveryNonce,
                            authTag: replacement.recoveryAuthTag,
                            keyId: replacement.recoveryKeyId,
                            expiresAt: replacement.recoveryExpiresAt,
                        },
                    };
                }
                await this.revokeWithinTransaction(transaction, expectedSessionId, now);
                return { kind: 'reused', sessionId: expectedSessionId };
            });
        }
        async revokeSession(sessionId, now) {
            await this.prisma.$transaction(async (transaction) => {
                await this.revokeWithinTransaction(transaction, sessionId, now);
            });
        }
        // logout فقط همان نشستی را که refresh ارائه‌شده به آن تعلق دارد باطل می‌کند.
        async logoutKnownSession(tokenHash, expectedSessionId, now) {
            return this.prisma.$transaction(async (transaction) => {
                const sessions = await transaction.$queryRaw `
        SELECT id FROM customer_auth_sessions
        WHERE id = CAST(${expectedSessionId} AS uuid)
        FOR UPDATE
      `;
                if (sessions[0] === undefined)
                    return false;
                const tokens = await transaction.$queryRaw `
        SELECT id FROM customer_refresh_tokens
        WHERE token_hash = ${tokenHash}
          AND session_id = CAST(${expectedSessionId} AS uuid)
        FOR UPDATE
      `;
                if (tokens[0] === undefined)
                    return false;
                await this.revokeWithinTransaction(transaction, expectedSessionId, now);
                return true;
            });
        }
        // وضعیت flow را فقط از authority هش‌شده سرور و بدون حدس از مسیر کلاینت برمی‌گرداند.
        async resolveFlow(flowTokenHash, now) {
            const grant = await this.prisma.customerRegistrationGrant.findUnique({
                where: { flowTokenHash },
                select: { expiresAt: true, consumedAt: true, invalidatedAt: true },
            });
            if (grant !== null &&
                grant.consumedAt === null &&
                grant.invalidatedAt === null &&
                grant.expiresAt > now) {
                return { kind: 'registration_required', expiresAt: grant.expiresAt };
            }
            const challenge = await this.prisma.customerOtpChallenge.findUnique({
                where: { flowTokenHash },
                select: {
                    mobile: true,
                    deliveryStatus: true,
                    expiresAt: true,
                    resendAvailableAt: true,
                    verifiedAt: true,
                    invalidatedAt: true,
                },
            });
            if (challenge !== null &&
                challenge.verifiedAt === null &&
                challenge.invalidatedAt === null &&
                challenge.expiresAt > now &&
                (challenge.deliveryStatus === 'ACCEPTED' || challenge.deliveryStatus === 'UNKNOWN')) {
                return {
                    kind: 'otp_pending',
                    mobile: challenge.mobile,
                    expiresAt: challenge.expiresAt,
                    resendAvailableAt: challenge.resendAvailableAt,
                };
            }
            return { kind: 'mobile_required' };
        }
        // ابطال نشست همه توکن‌های همان نشست و پاکت‌های بازیابی حساس را یکجا از اعتبار خارج می‌کند.
        async revokeWithinTransaction(transaction, sessionId, now) {
            await transaction.customerAuthSession.updateMany({
                where: { id: sessionId, revokedAt: null },
                data: { revokedAt: now, updatedAt: now },
            });
            await transaction.customerRefreshToken.updateMany({
                where: { sessionId, revokedAt: null },
                data: {
                    revokedAt: now,
                    recoveryCiphertext: null,
                    recoveryNonce: null,
                    recoveryAuthTag: null,
                    recoveryKeyId: null,
                    recoveryExpiresAt: null,
                },
            });
            await transaction.customerRefreshToken.updateMany({
                where: { sessionId },
                data: {
                    recoveryCiphertext: null,
                    recoveryNonce: null,
                    recoveryAuthTag: null,
                    recoveryKeyId: null,
                    recoveryExpiresAt: null,
                },
            });
        }
        sessionSelection() {
            return {
                id: true,
                customerId: true,
                csrfTokenHash: true,
                expiresAt: true,
                revokedAt: true,
                customer: {
                    select: {
                        id: true,
                        mobile: true,
                        firstName: true,
                        lastName: true,
                        disabledAt: true,
                    },
                },
            };
        }
    };
    return CustomerSessionRepository = _classThis;
})();
export { CustomerSessionRepository };
