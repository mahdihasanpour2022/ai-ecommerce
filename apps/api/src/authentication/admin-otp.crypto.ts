import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { ApiEnvironment } from '../config/environment.js';
import { API_ENVIRONMENT } from '../config/tokens.js';

@Injectable()
export class AdminOtpCrypto {
  constructor(@Inject(API_ENVIRONMENT) private readonly environment: ApiEnvironment) {}

  // OTP و flow token را با domain separation مستقل ادمین تولید می‌کند.
  issue(mobile: string) {
    const challengeId = randomUUID();
    const code = String(randomInt(100_000, 1_000_000));
    const flowToken = randomBytes(32).toString('base64url');
    return {
      challengeId, code, flowToken,
      flowTokenHash: this.flowTokenHash(flowToken),
      mobileKey: Uint8Array.from(createHmac('sha256', this.environment.adminOtp.mobileThrottleHmacKey).update(`admin-mobile:v1:${mobile}`).digest()),
      otpDigest: this.digest(challengeId, mobile, code),
    };
  }

  flowTokenHash(token: string): Uint8Array<ArrayBuffer> {
    return Uint8Array.from(createHash('sha256').update(token, 'utf8').digest());
  }

  verify(challengeId: string, mobile: string, code: string, digest: Uint8Array<ArrayBufferLike>): boolean {
    const candidate = this.digest(challengeId, mobile, code);
    return digest.byteLength === candidate.byteLength && timingSafeEqual(digest, candidate);
  }

  private digest(challengeId: string, mobile: string, code: string): Uint8Array<ArrayBuffer> {
    return Uint8Array.from(createHmac('sha256', this.environment.adminOtp.otpHmacKey).update(`admin-otp:v1:${challengeId}:${mobile}:${code}`).digest());
  }
}
