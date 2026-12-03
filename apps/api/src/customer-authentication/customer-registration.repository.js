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
let CustomerRegistrationRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var CustomerRegistrationRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CustomerRegistrationRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        sessionCrypto;
        constructor(prisma, sessionCrypto) {
            this.prisma = prisma;
            this.sessionCrypto = sessionCrypto;
        }
        // grant، موبایل، ساخت مشتری و نشست اولیه را در یک تراکنش قفل‌شده و غیرقابل تکرار نهایی می‌کند.
        async complete(flowTokenHash, input, now = new Date()) {
            return this.prisma.$transaction(async (transaction) => {
                const locked = await transaction.$queryRaw `
        SELECT id
        FROM customer_registration_grants
        WHERE flow_token_hash = ${flowTokenHash}
        FOR UPDATE
      `;
                if (locked[0] === undefined)
                    return { kind: 'flow_invalid' };
                const grant = await transaction.customerRegistrationGrant.findUnique({
                    where: { flowTokenHash },
                    include: { challenge: true },
                });
                if (grant === null ||
                    grant.consumedAt !== null ||
                    grant.invalidatedAt !== null ||
                    grant.challenge.verifiedAt === null) {
                    return { kind: 'flow_invalid' };
                }
                if (grant.expiresAt <= now) {
                    await transaction.customerRegistrationGrant.update({
                        where: { id: grant.id },
                        data: { invalidatedAt: now, updatedAt: now },
                    });
                    return { kind: 'expired' };
                }
                await transaction.$queryRaw `
        SELECT pg_advisory_xact_lock(hashtextextended(${grant.challenge.mobile}, 0))::text AS lock_result
      `;
                let customer = await transaction.customer.findUnique({
                    where: { mobile: grant.challenge.mobile },
                });
                if (customer !== null && customer.disabledAt !== null) {
                    await transaction.customerRegistrationGrant.update({
                        where: { id: grant.id },
                        data: { invalidatedAt: now, updatedAt: now },
                    });
                    return { kind: 'account_disabled' };
                }
                if (customer === null) {
                    customer = await transaction.customer.create({
                        data: {
                            mobile: grant.challenge.mobile,
                            firstName: input.firstName,
                            lastName: input.lastName,
                            lastLoginAt: now,
                            createdAt: now,
                            updatedAt: now,
                        },
                    });
                }
                else {
                    customer = await transaction.customer.update({
                        where: { id: customer.id },
                        data: { lastLoginAt: now, updatedAt: now },
                    });
                }
                const credentials = await this.sessionCrypto.issue(customer.id, now);
                await transaction.customerRegistrationGrant.update({
                    where: { id: grant.id },
                    data: { consumedAt: now, updatedAt: now },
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
    return CustomerRegistrationRepository = _classThis;
})();
export { CustomerRegistrationRepository };
