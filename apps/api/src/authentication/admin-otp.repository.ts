import { Injectable } from '@nestjs/common';
import { AdminOtpDeliveryStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../database/prisma.service.js';
import { AuthenticationCrypto, type IssuedLoginCredentials } from './authentication.crypto.js';
import { AdminOtpCrypto } from './admin-otp.crypto.js';
import { ADMIN_OTP_MAX_ATTEMPTS, ADMIN_OTP_MOBILE_LIMIT_15_MINUTES, ADMIN_OTP_MOBILE_LIMIT_24_HOURS } from './admin-otp.constants.js';

export interface PrepareAdminOtp { readonly challengeId: string; readonly flowTokenHash: Uint8Array<ArrayBuffer>; readonly mobileKey: Uint8Array<ArrayBuffer>; readonly otpDigest: Uint8Array<ArrayBuffer>; readonly expiresAt: Date; readonly resendAvailableAt: Date; readonly now: Date }
export type PrepareDecision = { readonly kind: 'eligible'; readonly adminUserId: string } | { readonly kind: 'ineligible' } | { readonly kind: 'resend'; readonly retryAfterSeconds: number } | { readonly kind: 'throttled'; readonly retryAfterSeconds: number };
export type VerifyDecision = { readonly kind: 'authenticated'; readonly credentials: IssuedLoginCredentials } | { readonly kind: 'flow_invalid' | 'expired' | 'invalid_code' | 'attempts_exceeded' | 'access_required' };

@Injectable()
export class AdminOtpRepository {
  constructor(private readonly prisma: PrismaService, private readonly otpCrypto: AdminOtpCrypto, private readonly authCrypto: AuthenticationCrypto) {}

  // throttle، eligibility و چرخش Challenge را زیر یک قفل پایدار موبایل اتمیک می‌کند.
  async prepare(mobile: string, command: PrepareAdminOtp): Promise<PrepareDecision> {
    return this.prisma.$transaction(async (tx) => {
      await tx.adminOtpMobileThrottle.upsert({ where: { mobileKey: command.mobileKey }, create: { mobileKey: command.mobileKey, updatedAt: command.now }, update: { updatedAt: command.now } });
      await tx.$queryRaw`SELECT mobile_key FROM admin_otp_mobile_throttles WHERE mobile_key = ${command.mobileKey} FOR UPDATE`;
      const admin = await tx.adminUser.findUnique({
        where: { mobile },
        select: { id: true, disabledAt: true, roles: { where: { role: { permissions: { some: { permission: { code: 'admin.access' } } } } }, select: { roleId: true }, take: 1 } },
      });
      if (admin === null || admin.disabledAt !== null || admin.roles.length === 0) return { kind: 'ineligible' } as const;
      const active = await tx.adminOtpChallenge.findFirst({ where: { adminUserId: admin.id, verifiedAt: null, invalidatedAt: null }, orderBy: { createdAt: 'desc' } });
      if (active !== null && command.now < active.resendAvailableAt) return { kind: 'resend', retryAfterSeconds: Math.max(1, Math.ceil((active.resendAvailableAt.getTime() - command.now.getTime()) / 1000)) } as const;
      const timestamps = await tx.adminOtpChallenge.findMany({ where: { adminUserId: admin.id, deliveryStatus: { not: AdminOtpDeliveryStatus.FAILED }, createdAt: { gte: new Date(command.now.getTime() - 86_400_000) } }, select: { createdAt: true }, orderBy: { createdAt: 'asc' } });
      for (const [window, limit] of [[900_000, ADMIN_OTP_MOBILE_LIMIT_15_MINUTES], [86_400_000, ADMIN_OTP_MOBILE_LIMIT_24_HOURS]] as const) {
        const recent = timestamps.filter(({ createdAt }) => command.now.getTime() - createdAt.getTime() < window);
        if (recent.length >= limit && recent[0] !== undefined) return { kind: 'throttled', retryAfterSeconds: Math.max(1, Math.ceil((recent[0].createdAt.getTime() + window - command.now.getTime()) / 1000)) } as const;
      }
      if (active !== null) await tx.adminOtpChallenge.update({ where: { id: active.id }, data: { invalidatedAt: command.now, updatedAt: command.now } });
      await tx.adminOtpChallenge.create({ data: { id: command.challengeId, adminUserId: admin.id, flowTokenHash: command.flowTokenHash, otpDigest: command.otpDigest, expiresAt: command.expiresAt, resendAvailableAt: command.resendAvailableAt, createdAt: command.now, updatedAt: command.now } });
      return { kind: 'eligible', adminUserId: admin.id } as const;
    });
  }

  async reconcile(id: string, status: 'ACCEPTED' | 'REJECTED' | 'UNKNOWN', now: Date): Promise<void> {
    const deliveryStatus = status === 'REJECTED' ? AdminOtpDeliveryStatus.FAILED : AdminOtpDeliveryStatus[status];
    const result = await this.prisma.adminOtpChallenge.updateMany({ where: { id, deliveryStatus: AdminOtpDeliveryStatus.PENDING, verifiedAt: null, invalidatedAt: null }, data: { deliveryStatus, ...(status === 'REJECTED' ? { invalidatedAt: now } : {}), updatedAt: now } });
    if (result.count !== 1) throw new Error('Admin OTP delivery state was not reconcilable.');
  }

  async flow(flowTokenHash: Uint8Array<ArrayBuffer>, now = new Date()) {
    return this.prisma.adminOtpChallenge.findFirst({
      where: {
        flowTokenHash,
        verifiedAt: null,
        invalidatedAt: null,
        expiresAt: { gt: now },
        deliveryStatus: {
          in: [AdminOtpDeliveryStatus.ACCEPTED, AdminOtpDeliveryStatus.UNKNOWN],
        },
        adminUser: {
          disabledAt: null,
          mobile: { not: null },
          roles: {
            some: {
              role: {
                permissions: { some: { permission: { code: 'admin.access' } } },
              },
            },
          },
        },
      },
      select: {
        expiresAt: true,
        resendAvailableAt: true,
        adminUser: { select: { mobile: true } },
      },
    });
  }

  // اعتبار کد، مجوز جاری، مصرف Challenge و ایجاد Session را در یک transaction انجام می‌دهد.
  async verify(flowTokenHash: Uint8Array<ArrayBuffer>, code: string, validFormat: boolean, now = new Date()): Promise<VerifyDecision> {
    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ id: string }>>`SELECT id FROM admin_otp_challenges WHERE flow_token_hash = ${flowTokenHash} FOR UPDATE`;
      if (rows[0] === undefined) return { kind: 'flow_invalid' } as const;
      const challenge = await tx.adminOtpChallenge.findUnique({ where: { flowTokenHash }, include: { adminUser: { include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } } } });
      if (challenge === null || challenge.verifiedAt !== null || challenge.invalidatedAt !== null || !['ACCEPTED', 'UNKNOWN'].includes(challenge.deliveryStatus)) return { kind: 'flow_invalid' } as const;
      if (challenge.expiresAt <= now) { await tx.adminOtpChallenge.update({ where: { id: challenge.id }, data: { invalidatedAt: now, updatedAt: now } }); return { kind: 'expired' } as const; }
      if (challenge.failedAttemptCount >= ADMIN_OTP_MAX_ATTEMPTS) return { kind: 'attempts_exceeded' } as const;
      const mobile = challenge.adminUser.mobile;
      const matches = mobile !== null && this.otpCrypto.verify(challenge.id, mobile, code, challenge.otpDigest);
      if (!validFormat || !matches) {
        const count = challenge.failedAttemptCount + 1; const terminal = count >= ADMIN_OTP_MAX_ATTEMPTS;
        await tx.adminOtpChallenge.update({ where: { id: challenge.id }, data: { failedAttemptCount: count, invalidatedAt: terminal ? now : null, updatedAt: now } });
        return { kind: terminal ? 'attempts_exceeded' : 'invalid_code' } as const;
      }
      const allowed =
        challenge.adminUser.disabledAt === null &&
        challenge.adminUser.mobile !== null &&
        challenge.adminUser.roles.some(({ role }) =>
          role.permissions.some(({ permission }) => permission.code === 'admin.access'),
        );
      if (!allowed) { await tx.adminOtpChallenge.update({ where: { id: challenge.id }, data: { invalidatedAt: now, updatedAt: now } }); return { kind: 'access_required' } as const; }
      const credentials = await this.authCrypto.issueLoginCredentials(challenge.adminUserId, now);
      await tx.adminOtpChallenge.update({ where: { id: challenge.id }, data: { verifiedAt: now, updatedAt: now } });
      await tx.authSession.create({ data: { id: credentials.sessionId, adminUserId: challenge.adminUserId, csrfTokenHash: credentials.csrfTokenHash, expiresAt: credentials.sessionExpiresAt, lastUsedAt: now, createdAt: now, updatedAt: now, refreshThrottle: { create: { windowStartedAt: null, attemptCount: 0 } }, refreshTokens: { create: { tokenHash: credentials.refreshTokenHash, expiresAt: credentials.sessionExpiresAt, createdAt: now } } } });
      return { kind: 'authenticated', credentials } as const;
    });
  }
}
