import { Inject, Injectable } from '@nestjs/common';
import { OTP_SENDER, type OtpSender } from '../otp/otp-sender.js';
import {
  ADMIN_ACCESS_REQUIRED_MESSAGE, ADMIN_OTP_ATTEMPTS_EXCEEDED_MESSAGE,
  ADMIN_OTP_EXPIRED_MESSAGE, ADMIN_OTP_FLOW_INVALID_MESSAGE, ADMIN_OTP_INVALID_MESSAGE,
  ADMIN_OTP_LIFETIME_SECONDS, ADMIN_OTP_RATE_LIMITED_MESSAGE,
  ADMIN_OTP_RESEND_NOT_READY_MESSAGE, ADMIN_OTP_RESEND_SECONDS,
} from './admin-otp.constants.js';
import { AdminOtpCrypto } from './admin-otp.crypto.js';
import { AdminOtpRepository } from './admin-otp.repository.js';
import { AuthenticationError } from './authentication.errors.js';

@Injectable()
export class AdminOtpService {
  constructor(private readonly crypto: AdminOtpCrypto, private readonly repository: AdminOtpRepository, @Inject(OTP_SENDER) private readonly sender: OtpSender) {}

  // Challenge را فقط پس از اثبات دسترسی می‌سازد و نتیجه ارسال را روی همان رکورد reconcile می‌کند.
  async request(mobile: string, now = new Date()) {
    const secrets = this.crypto.issue(mobile);
    const expiresAt = new Date(now.getTime() + ADMIN_OTP_LIFETIME_SECONDS * 1000);
    const resendAvailableAt = new Date(now.getTime() + ADMIN_OTP_RESEND_SECONDS * 1000);
    const decision = await this.repository.prepare(mobile, { challengeId: secrets.challengeId, flowTokenHash: secrets.flowTokenHash, mobileKey: secrets.mobileKey, otpDigest: secrets.otpDigest, expiresAt, resendAvailableAt, now });
    if (decision.kind === 'ineligible') throw new AuthenticationError(403, 'ADMIN_ACCESS_REQUIRED', ADMIN_ACCESS_REQUIRED_MESSAGE);
    if (decision.kind === 'resend') throw new AuthenticationError(429, 'OTP_RESEND_NOT_READY', ADMIN_OTP_RESEND_NOT_READY_MESSAGE, decision.retryAfterSeconds);
    if (decision.kind === 'throttled') throw new AuthenticationError(429, 'AUTH_RATE_LIMITED', ADMIN_OTP_RATE_LIMITED_MESSAGE, decision.retryAfterSeconds);
    const outcome = await this.sender.send({ mobile, code: secrets.code, clientReferenceId: secrets.challengeId });
    await this.repository.reconcile(secrets.challengeId, outcome.status, now);
    return { deliveryStatus: outcome.status, flowToken: secrets.flowToken, mobile, expiresAt, resendAvailableAt };
  }

  async flow(token: string, now = new Date()) {
    return this.repository.flow(this.crypto.flowTokenHash(token), now);
  }

  // تصمیم‌های transaction را به خطاهای عمومی پایدار تبدیل می‌کند.
  async verify(token: string, code: string, validFormat: boolean) {
    const result = await this.repository.verify(this.crypto.flowTokenHash(token), code, validFormat);
    switch (result.kind) {
      case 'authenticated': return result.credentials;
      case 'expired': throw new AuthenticationError(410, 'OTP_EXPIRED', ADMIN_OTP_EXPIRED_MESSAGE);
      case 'invalid_code': throw new AuthenticationError(422, 'OTP_INVALID', ADMIN_OTP_INVALID_MESSAGE);
      case 'attempts_exceeded': throw new AuthenticationError(429, 'OTP_ATTEMPTS_EXCEEDED', ADMIN_OTP_ATTEMPTS_EXCEEDED_MESSAGE);
      case 'access_required': throw new AuthenticationError(403, 'ADMIN_ACCESS_REQUIRED', ADMIN_ACCESS_REQUIRED_MESSAGE);
      case 'flow_invalid': throw new AuthenticationError(401, 'AUTH_FLOW_INVALID', ADMIN_OTP_FLOW_INVALID_MESSAGE);
    }
  }
}
