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
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomUUID, timingSafeEqual, } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { SignJWT } from 'jose';
let AuthenticationCrypto = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var AuthenticationCrypto = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            AuthenticationCrypto = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        environment;
        dummyHash;
        constructor(environment) {
            this.environment = environment;
            this.dummyHash = argon2.hash(randomBytes(32), this.argonOptions());
        }
        identifierKey(identifier) {
            return Uint8Array.from(createHmac('sha256', this.environment.authentication.loginThrottleHmacKey)
                .update(identifier, 'utf8')
                .digest());
        }
        async verifyPassword(passwordHash, password) {
            const hash = passwordHash ?? (await this.dummyHash);
            try {
                const valid = await argon2.verify(hash, password);
                return passwordHash !== null && valid;
            }
            catch {
                return false;
            }
        }
        passwordNeedsRehash(passwordHash) {
            return argon2.needsRehash(passwordHash, this.argonOptions());
        }
        async hashPassword(password) {
            return argon2.hash(password, this.argonOptions());
        }
        async issueLoginCredentials(adminUserId, now = new Date()) {
            const sessionId = randomUUID();
            const csrfToken = this.deriveCsrfToken(sessionId, this.environment.authentication.csrfActiveKid);
            const refreshToken = randomBytes(32).toString('base64url');
            const sessionExpiresAt = new Date(now.getTime() + this.environment.authentication.refreshTokenTtlSeconds * 1000);
            const access = await this.issueAccessCredential(adminUserId, sessionId, now);
            return {
                sessionId,
                csrfToken,
                csrfTokenHash: this.sha256(csrfToken),
                refreshToken,
                refreshTokenHash: this.sha256(refreshToken),
                accessToken: access.accessToken,
                accessExpiresAt: access.accessExpiresAt,
                sessionExpiresAt,
            };
        }
        async issueRefreshCredentials(adminUserId, sessionId, sessionExpiresAt, now = new Date()) {
            const tokenId = randomUUID();
            const refreshToken = randomBytes(32).toString('base64url');
            const recoveryExpiresAt = new Date(Math.min(sessionExpiresAt.getTime(), now.getTime() + this.environment.authentication.refreshReuseGraceSeconds * 1000));
            const access = await this.issueAccessCredential(adminUserId, sessionId, now);
            return {
                tokenId,
                refreshToken,
                refreshTokenHash: this.sha256(refreshToken),
                accessToken: access.accessToken,
                accessExpiresAt: access.accessExpiresAt,
                recovery: this.encryptRefreshToken(refreshToken, sessionId, tokenId, recoveryExpiresAt),
            };
        }
        async issueAccessCredential(adminUserId, sessionId, now = new Date()) {
            const issuedAt = Math.floor(now.getTime() / 1000);
            const jti = randomUUID();
            const accessExpiresAt = new Date(now.getTime() + this.environment.authentication.accessTokenTtlSeconds * 1000);
            const accessToken = await new SignJWT({ sid: sessionId })
                .setProtectedHeader({
                alg: 'EdDSA',
                typ: 'at+jwt',
                kid: this.environment.authentication.jwtActiveKid,
            })
                .setSubject(adminUserId)
                .setIssuer(this.environment.authentication.jwtIssuer)
                .setAudience(this.environment.authentication.jwtAudience)
                .setJti(jti)
                .setIssuedAt(issuedAt)
                .setExpirationTime(Math.floor(accessExpiresAt.getTime() / 1000))
                .sign(this.environment.authentication.jwtPrivateKey);
            return { accessToken, accessExpiresAt };
        }
        decryptRefreshToken(sessionId, tokenId, envelope) {
            const key = this.environment.authentication.refreshRecoveryKeys.get(envelope.keyId);
            if (key === undefined ||
                envelope.nonce.byteLength !== 12 ||
                envelope.authTag.byteLength !== 16 ||
                envelope.ciphertext.byteLength === 0) {
                throw new Error('Refresh recovery envelope is unavailable.');
            }
            try {
                const decipher = createDecipheriv('aes-256-gcm', key, envelope.nonce, {
                    authTagLength: 16,
                });
                decipher.setAAD(this.recoveryAad(sessionId, tokenId, envelope.expiresAt));
                decipher.setAuthTag(envelope.authTag);
                const plaintext = Buffer.concat([
                    decipher.update(envelope.ciphertext),
                    decipher.final(),
                ]).toString('utf8');
                if (!/^[A-Za-z0-9_-]{43}$/u.test(plaintext)) {
                    throw new Error('Recovered credential has an invalid shape.');
                }
                return plaintext;
            }
            catch {
                throw new Error('Refresh recovery envelope authentication failed.');
            }
        }
        recoverCsrfToken(sessionId, storedHash) {
            if (storedHash.byteLength !== 32)
                return null;
            let match = null;
            const expected = Buffer.from(storedHash);
            for (const kid of this.environment.authentication.csrfHmacKeys.keys()) {
                const candidate = this.deriveCsrfToken(sessionId, kid);
                const candidateHash = Buffer.from(this.sha256(candidate));
                if (timingSafeEqual(candidateHash, expected))
                    match = candidate;
            }
            return match;
        }
        verifyCsrfToken(token, storedHash) {
            if (!/^[A-Za-z0-9_-]{43}$/u.test(token) || storedHash.byteLength !== 32)
                return false;
            return timingSafeEqual(Buffer.from(this.sha256(token)), Buffer.from(storedHash));
        }
        hashOpaqueCredential(value) {
            return this.sha256(value);
        }
        verifyOpaqueCredential(value, storedHash) {
            if (!/^[A-Za-z0-9_-]{43}$/u.test(value) || storedHash.byteLength !== 32)
                return false;
            return timingSafeEqual(Buffer.from(this.sha256(value)), Buffer.from(storedHash));
        }
        deriveCsrfToken(sessionId, kid) {
            const key = this.environment.authentication.csrfHmacKeys.get(kid);
            if (key === undefined)
                throw new Error('Configured CSRF key is unavailable.');
            return createHmac('sha256', key).update(sessionId, 'utf8').digest('base64url');
        }
        encryptRefreshToken(refreshToken, sessionId, tokenId, expiresAt) {
            const keyId = this.environment.authentication.refreshRecoveryActiveKid;
            const key = this.environment.authentication.refreshRecoveryKeys.get(keyId);
            if (key === undefined)
                throw new Error('Configured refresh recovery key is unavailable.');
            const nonce = randomBytes(12);
            const cipher = createCipheriv('aes-256-gcm', key, nonce, { authTagLength: 16 });
            cipher.setAAD(this.recoveryAad(sessionId, tokenId, expiresAt));
            const ciphertext = Buffer.concat([cipher.update(refreshToken, 'utf8'), cipher.final()]);
            return {
                ciphertext: Uint8Array.from(ciphertext),
                nonce: Uint8Array.from(nonce),
                authTag: Uint8Array.from(cipher.getAuthTag()),
                keyId,
                expiresAt,
            };
        }
        recoveryAad(sessionId, tokenId, expiresAt) {
            return Buffer.from(`e-commerce:refresh-recovery:v1:${sessionId}:${tokenId}:${expiresAt.getTime()}`, 'utf8');
        }
        sha256(value) {
            return Uint8Array.from(createHash('sha256').update(value, 'utf8').digest());
        }
        argonOptions() {
            return {
                raw: false,
                type: argon2.argon2id,
                version: 0x13,
                memoryCost: this.environment.authentication.argon2MemoryKiB,
                timeCost: this.environment.authentication.argon2TimeCost,
                parallelism: this.environment.authentication.argon2Parallelism,
                hashLength: 32,
            };
        }
    };
    return AuthenticationCrypto = _classThis;
})();
export { AuthenticationCrypto };
