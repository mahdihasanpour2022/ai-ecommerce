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
let AuthenticationRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var AuthenticationRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            AuthenticationRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        environment;
        constructor(prisma, environment) {
            this.prisma = prisma;
            this.environment = environment;
        }
        async consumeAccountAttempt(identifierKey, now = new Date()) {
            const config = this.environment.authentication;
            return this.prisma.$transaction(async (transaction) => {
                await transaction.$executeRaw `
        INSERT INTO admin_login_throttles (identifier_key, failure_count, updated_at)
        VALUES (${identifierKey}, 0, ${now})
        ON CONFLICT (identifier_key) DO NOTHING
      `;
                const rows = await transaction.$queryRaw `
        SELECT
          window_started_at AS "windowStartedAt",
          failure_count AS "failureCount",
          delay_until AS "delayUntil"
        FROM admin_login_throttles
        WHERE identifier_key = ${identifierKey}
        FOR UPDATE
      `;
                const row = rows[0];
                if (row === undefined)
                    throw new Error('Login throttle row was not created.');
                if (row.delayUntil !== null && row.delayUntil > now) {
                    return Math.max(1, Math.ceil((row.delayUntil.getTime() - now.getTime()) / 1000));
                }
                const windowExpired = row.windowStartedAt === null ||
                    now.getTime() - row.windowStartedAt.getTime() >= config.loginWindowSeconds * 1000;
                const failureCount = windowExpired ? 1 : row.failureCount + 1;
                let delayUntil = null;
                if (failureCount >= config.loginAccountFailureLimit) {
                    const exponent = Math.min(30, failureCount - config.loginAccountFailureLimit);
                    const delaySeconds = Math.min(config.loginMaxDelaySeconds, config.loginInitialDelaySeconds * 2 ** exponent);
                    delayUntil = new Date(now.getTime() + delaySeconds * 1000);
                }
                await transaction.adminLoginThrottle.update({
                    where: { identifierKey },
                    data: {
                        windowStartedAt: windowExpired ? now : row.windowStartedAt,
                        failureCount,
                        delayUntil,
                    },
                });
                return null;
            });
        }
        async findAdmin(identifier, identifierKind) {
            const admin = await this.prisma.adminUser.findUnique({
                where: identifierKind === 'email' ? { email: identifier } : { username: identifier },
                select: {
                    id: true,
                    passwordHash: true,
                    disabledAt: true,
                    roles: {
                        where: {
                            role: {
                                permissions: { some: { permission: { code: 'admin.access' } } },
                            },
                        },
                        select: { roleId: true },
                        take: 1,
                    },
                },
            });
            if (admin === null || admin.passwordHash === null)
                return null;
            return {
                id: admin.id,
                passwordHash: admin.passwordHash,
                disabled: admin.disabledAt !== null,
                eligible: admin.roles.length > 0,
            };
        }
        async findCurrentSession(sessionId) {
            return this.prisma.authSession.findUnique({
                where: { id: sessionId },
                select: this.currentSessionSelection(),
            });
        }
        async findRefreshCredential(tokenHash) {
            return this.prisma.refreshToken.findUnique({
                where: { tokenHash },
                select: {
                    id: true,
                    sessionId: true,
                    expiresAt: true,
                    rotatedAt: true,
                    revokedAt: true,
                    replacedByTokenId: true,
                    session: { select: this.currentSessionSelection() },
                },
            });
        }
        async rotateOrRecoverRefresh(tokenHash, expectedSessionId, expectedAdminId, candidate, now = new Date()) {
            const config = this.environment.authentication;
            return this.prisma.$transaction(async (transaction) => {
                const admins = await transaction.$queryRaw `
        SELECT id
        FROM admin_users
        WHERE id = CAST(${expectedAdminId} AS uuid)
        FOR UPDATE
      `;
                if (admins[0] === undefined)
                    return { kind: 'invalid' };
                const sessions = await transaction.$queryRaw `
        SELECT id
        FROM auth_sessions
        WHERE id = CAST(${expectedSessionId} AS uuid)
          AND admin_user_id = CAST(${expectedAdminId} AS uuid)
        FOR UPDATE
      `;
                if (sessions[0] === undefined)
                    return { kind: 'invalid' };
                await transaction.$queryRaw `
        SELECT aur.admin_user_id
        FROM admin_user_roles AS aur
        INNER JOIN role_permissions AS rp ON rp.role_id = aur.role_id
        INNER JOIN permissions AS p ON p.id = rp.permission_id
        WHERE aur.admin_user_id = CAST(${expectedAdminId} AS uuid)
          AND p.code = 'admin.access'
        FOR SHARE OF aur, rp
      `;
                const tokens = await transaction.$queryRaw `
        SELECT id
        FROM refresh_tokens
        WHERE token_hash = ${tokenHash}
        FOR UPDATE
      `;
                if (tokens[0] === undefined)
                    return { kind: 'invalid' };
                const token = await transaction.refreshToken.findUnique({
                    where: { tokenHash },
                    select: {
                        id: true,
                        sessionId: true,
                        expiresAt: true,
                        rotatedAt: true,
                        revokedAt: true,
                        replacedByTokenId: true,
                        session: { select: this.currentSessionSelection() },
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
                if (token.session.adminUser.disabledAt !== null) {
                    return { kind: 'account_disabled' };
                }
                const hasAccess = token.session.adminUser.roles.some(({ role }) => role.permissions.some(({ permission }) => permission.code === 'admin.access'));
                if (!hasAccess)
                    return { kind: 'insufficient_permission' };
                const throttleRows = await transaction.$queryRaw `
        SELECT
          window_started_at AS "windowStartedAt",
          attempt_count AS "attemptCount"
        FROM auth_session_refresh_throttles
        WHERE session_id = CAST(${expectedSessionId} AS uuid)
        FOR UPDATE
      `;
                const throttle = throttleRows[0];
                if (throttle === undefined)
                    throw new Error('Refresh throttle row is unavailable.');
                const windowMilliseconds = 60_000;
                const windowExpired = throttle.windowStartedAt === null ||
                    now.getTime() - throttle.windowStartedAt.getTime() >= windowMilliseconds;
                if (!windowExpired && throttle.attemptCount >= config.refreshSessionLimitPerMinute) {
                    return {
                        kind: 'throttled',
                        retryAfterSeconds: Math.max(1, Math.ceil((throttle.windowStartedAt.getTime() + windowMilliseconds - now.getTime()) / 1000)),
                    };
                }
                await transaction.authSessionRefreshThrottle.update({
                    where: { sessionId: expectedSessionId },
                    data: {
                        windowStartedAt: windowExpired ? now : throttle.windowStartedAt,
                        attemptCount: windowExpired ? 1 : throttle.attemptCount + 1,
                    },
                });
                if (token.rotatedAt === null) {
                    await transaction.refreshToken.update({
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
                    await transaction.refreshToken.create({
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
                    await transaction.refreshToken.update({
                        where: { id: token.id },
                        data: { replacedByTokenId: candidate.tokenId },
                    });
                    await transaction.authSession.update({
                        where: { id: expectedSessionId },
                        data: { lastUsedAt: now },
                    });
                    return { kind: 'rotated' };
                }
                const withinGrace = now.getTime() - token.rotatedAt.getTime() <= config.refreshReuseGraceSeconds * 1000;
                const replacement = token.replacedByTokenId === null
                    ? null
                    : await transaction.refreshToken.findUnique({
                        where: {
                            id_sessionId: {
                                id: token.replacedByTokenId,
                                sessionId: expectedSessionId,
                            },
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
                await transaction.authSession.update({
                    where: { id: expectedSessionId },
                    data: { revokedAt: now },
                });
                await transaction.refreshToken.updateMany({
                    where: { sessionId: expectedSessionId, revokedAt: null },
                    data: {
                        revokedAt: now,
                        recoveryCiphertext: null,
                        recoveryNonce: null,
                        recoveryAuthTag: null,
                        recoveryKeyId: null,
                        recoveryExpiresAt: null,
                    },
                });
                await transaction.refreshToken.updateMany({
                    where: { sessionId: expectedSessionId },
                    data: {
                        recoveryCiphertext: null,
                        recoveryNonce: null,
                        recoveryAuthTag: null,
                        recoveryKeyId: null,
                        recoveryExpiresAt: null,
                    },
                });
                return { kind: 'reused', sessionId: expectedSessionId };
            });
        }
        async revokeSessionForRefreshReuse(sessionId, now = new Date()) {
            await this.prisma.$transaction(async (transaction) => {
                await transaction.authSession.updateMany({
                    where: { id: sessionId, revokedAt: null },
                    data: { revokedAt: now },
                });
                await transaction.refreshToken.updateMany({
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
                await transaction.refreshToken.updateMany({
                    where: { sessionId },
                    data: {
                        recoveryCiphertext: null,
                        recoveryNonce: null,
                        recoveryAuthTag: null,
                        recoveryKeyId: null,
                        recoveryExpiresAt: null,
                    },
                });
            });
        }
        async logoutKnownSession(tokenHash, expectedSessionId, now = new Date()) {
            return this.prisma.$transaction(async (transaction) => {
                const sessions = await transaction.$queryRaw `
        SELECT id
        FROM auth_sessions
        WHERE id = CAST(${expectedSessionId} AS uuid)
        FOR UPDATE
      `;
                if (sessions[0] === undefined)
                    return false;
                const tokens = await transaction.$queryRaw `
        SELECT id
        FROM refresh_tokens
        WHERE token_hash = ${tokenHash}
          AND session_id = CAST(${expectedSessionId} AS uuid)
        FOR UPDATE
      `;
                if (tokens[0] === undefined)
                    return false;
                await transaction.authSession.updateMany({
                    where: { id: expectedSessionId, revokedAt: null },
                    data: { revokedAt: now },
                });
                await transaction.refreshToken.updateMany({
                    where: { sessionId: expectedSessionId, revokedAt: null },
                    data: {
                        revokedAt: now,
                        recoveryCiphertext: null,
                        recoveryNonce: null,
                        recoveryAuthTag: null,
                        recoveryKeyId: null,
                        recoveryExpiresAt: null,
                    },
                });
                await transaction.refreshToken.updateMany({
                    where: { sessionId: expectedSessionId },
                    data: {
                        recoveryCiphertext: null,
                        recoveryNonce: null,
                        recoveryAuthTag: null,
                        recoveryKeyId: null,
                        recoveryExpiresAt: null,
                    },
                });
                return true;
            });
        }
        async commitSuccessfulLogin(adminUserId, identifierKey, credentials, replacementPasswordHash, now = new Date()) {
            await this.prisma.$transaction(async (transaction) => {
                if (replacementPasswordHash !== null) {
                    await transaction.adminUser.update({
                        where: { id: adminUserId },
                        data: { passwordHash: replacementPasswordHash },
                    });
                }
                await transaction.authSession.create({
                    data: {
                        id: credentials.sessionId,
                        adminUserId,
                        csrfTokenHash: credentials.csrfTokenHash,
                        expiresAt: credentials.sessionExpiresAt,
                        lastUsedAt: now,
                        createdAt: now,
                        updatedAt: now,
                        refreshThrottle: {
                            create: { windowStartedAt: null, attemptCount: 0 },
                        },
                        refreshTokens: {
                            create: {
                                tokenHash: credentials.refreshTokenHash,
                                expiresAt: credentials.sessionExpiresAt,
                                createdAt: now,
                            },
                        },
                    },
                });
                await transaction.adminLoginThrottle.deleteMany({ where: { identifierKey } });
            });
        }
        currentSessionSelection() {
            return {
                id: true,
                adminUserId: true,
                csrfTokenHash: true,
                expiresAt: true,
                revokedAt: true,
                adminUser: {
                    select: {
                        id: true,
                        email: true,
                        displayName: true,
                        disabledAt: true,
                        roles: {
                            select: {
                                role: {
                                    select: {
                                        code: true,
                                        permissions: {
                                            select: { permission: { select: { code: true } } },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            };
        }
    };
    return AuthenticationRepository = _classThis;
})();
export { AuthenticationRepository };
