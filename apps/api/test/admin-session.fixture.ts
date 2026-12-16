import { randomUUID } from 'node:crypto';

import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from '../src/authentication/authentication.constants.js';
import {
  AuthenticationCrypto,
  type IssuedLoginCredentials,
} from '../src/authentication/authentication.crypto.js';
import type { PrismaService } from '../src/database/prisma.service.js';

export interface AdminSessionFixture {
  readonly adminId: string;
  readonly mobile: string;
  readonly accessCookie: string;
  readonly refreshCookie: string;
  readonly csrfToken: string;
}

function uniqueMobile(): string {
  const digits = Number(
    BigInt(`0x${randomUUID().replaceAll('-', '').slice(0, 12)}`) % 1_000_000_000n,
  );
  return `+989${String(digits).padStart(9, '0')}`;
}

// نشست تست را با همان credentialهای امضاشدهٔ runtime و بدون بازگرداندن مسیر ورود حذف‌شده می‌سازد.
export async function createAdminSessionFixture(
  prisma: PrismaService,
  crypto: AuthenticationCrypto,
  roleCode = 'SUPER_ADMIN',
  displayName: string | null = null,
): Promise<AdminSessionFixture> {
  const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
  const mobile = uniqueMobile();
  const admin = await prisma.adminUser.create({
    data: { mobile, displayName, roles: { create: { roleId: role.id } } },
    select: { id: true },
  });
  return issueAdminSessionFixture(prisma, crypto, admin.id, mobile);
}

// برای سناریوهای چندنشستی، credential تازه را برای همان هویت ادمین ثبت می‌کند.
export async function issueAdminSessionFixture(
  prisma: PrismaService,
  crypto: AuthenticationCrypto,
  adminId: string,
  mobile: string,
): Promise<AdminSessionFixture> {
  const credentials = await crypto.issueLoginCredentials(adminId);
  await persistAdminSessionFixture(prisma, adminId, credentials);
  return {
    adminId,
    mobile,
    accessCookie: `${ACCESS_COOKIE_NAME}=${credentials.accessToken}`,
    refreshCookie: `${REFRESH_COOKIE_NAME}=${credentials.refreshToken}`,
    csrfToken: credentials.csrfToken,
  };
}

// credential صادرشده را برای سناریوهای زمانی خاص با همان ساختار persistence واقعی ثبت می‌کند.
export async function persistAdminSessionFixture(
  prisma: PrismaService,
  adminId: string,
  credentials: IssuedLoginCredentials,
  now = new Date(),
): Promise<void> {
  await prisma.authSession.create({
    data: {
      id: credentials.sessionId,
      adminUserId: adminId,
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
}
