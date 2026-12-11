import * as argon2 from 'argon2';

import type { PrismaClient, Prisma } from '../generated/prisma/client.js';
import { normalizeIranianMobile } from '../customer-authentication/iranian-mobile.js';

export const SUPER_ADMIN_ROLE_CODE = 'SUPER_ADMIN';
const REQUIRED_SUPER_ADMIN_PERMISSION_CODES = [
  'admin.access',
  'admin.access.manage',
  'catalog.read',
  'catalog.manage',
  'inventory.update',
  'product.media.manage',
  'settings.price.display.unit.update',
] as const;
const PROVISIONING_ADVISORY_LOCK_KEY = 7_361_340_400_000_003n;
export const ARGON2_OPTIONS = Object.freeze({
  type: argon2.argon2id,
  version: 0x13,
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
  hashLength: 32,
});

export type ProvisioningErrorCode =
  | 'INVALID_INPUT'
  | 'REFERENCE_DATA_INVALID'
  | 'STATE_CONFLICT';

export class ProvisioningError extends Error {
  constructor(
    readonly code: ProvisioningErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ProvisioningError';
  }
}

export interface SuperAdminMobileEnvironmentInput {
  ADMIN_SUPER_ADMIN_MOBILE_1?: string | undefined;
  ADMIN_SUPER_ADMIN_MOBILE_2?: string | undefined;
}

export interface SuperAdminMobileInput {
  readonly mobiles: readonly [string] | readonly [string, string];
}

export interface SuperAdminProvisioningResult {
  readonly adminUserIds: readonly string[];
  readonly createdCount: number;
  readonly updatedCount: number;
}

function invalidInput(message: string): never {
  throw new ProvisioningError('INVALID_INPUT', message);
}

// هش credential قبلی را با پارامترهای امن و ثابت سازگار نگه می‌دارد.
export async function hashAdminPassword(password: string): Promise<string> {
  return argon2.hash(password, ARGON2_OPTIONS);
}

// ورودی محیطی را پیش از هر write به یک یا دو موبایل canonical یکتا تبدیل می‌کند.
export function parseSuperAdminMobileInput(
  environment: SuperAdminMobileEnvironmentInput,
): SuperAdminMobileInput {
  const firstValue = environment.ADMIN_SUPER_ADMIN_MOBILE_1;
  const secondValue = environment.ADMIN_SUPER_ADMIN_MOBILE_2;

  if (firstValue === undefined || firstValue.length === 0) {
    invalidInput('The first Super Admin mobile is required.');
  }
  if (secondValue !== undefined && secondValue.length === 0) {
    invalidInput('The second Super Admin mobile must not be empty.');
  }

  const firstMobile = normalizeIranianMobile(firstValue);
  const secondMobile =
    secondValue === undefined ? undefined : normalizeIranianMobile(secondValue);
  if (firstMobile === null || secondMobile === null) {
    invalidInput('A Super Admin mobile is invalid.');
  }
  if (secondMobile === firstMobile) {
    invalidInput('Super Admin mobiles must be unique.');
  }

  return secondMobile === undefined
    ? { mobiles: [firstMobile] }
    : { mobiles: [firstMobile, secondMobile] };
}

function stateConflict(message: string): never {
  throw new ProvisioningError('STATE_CONFLICT', message);
}

// داده‌های مرجع لازم برای ورود و مدیریت دسترسی Super Admin را fail-closed بررسی می‌کند.
async function requireSuperAdminRole(transaction: Prisma.TransactionClient) {
  const role = await transaction.role.findUnique({
    where: { code: SUPER_ADMIN_ROLE_CODE },
    select: {
      id: true,
      permissions: {
        where: { permission: { code: { in: [...REQUIRED_SUPER_ADMIN_PERMISSION_CODES] } } },
        select: { permission: { select: { code: true } } },
      },
    },
  });
  const grantedCodes = new Set(role?.permissions.map(({ permission }) => permission.code));
  if (
    role === null ||
    REQUIRED_SUPER_ADMIN_PERMISSION_CODES.some((code) => !grantedCodes.has(code))
  ) {
    throw new ProvisioningError(
      'REFERENCE_DATA_INVALID',
      'Required Super Admin authorization reference data is unavailable.',
    );
  }
  return role;
}

// وضعیت موجود را زیر lock به‌صورت idempotent به یک یا دو Super Admin موبایلی محدود می‌کند.
export async function provisionMobileSuperAdmins(
  prisma: PrismaClient,
  input: SuperAdminMobileInput,
): Promise<SuperAdminProvisioningResult> {
  return prisma.$transaction(
    async (transaction) => {
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(${PROVISIONING_ADVISORY_LOCK_KEY})::text AS lock_result
      `;

      const role = await requireSuperAdminRole(transaction);
      const superAdmins = await transaction.adminUser.findMany({
        where: { roles: { some: { roleId: role.id } } },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        select: { id: true, mobile: true, disabledAt: true },
      });

      if (superAdmins.length === 0 || superAdmins.length > 2) {
        stateConflict('The existing Super Admin count is ambiguous.');
      }
      if (superAdmins.some(({ disabledAt }) => disabledAt !== null)) {
        stateConflict('A disabled Super Admin cannot be provisioned.');
      }
      if (superAdmins.length > input.mobiles.length) {
        stateConflict('The requested mobile count conflicts with existing Super Admins.');
      }

      if (superAdmins.length === 2) {
        const existingMobiles = new Set(superAdmins.map(({ mobile }) => mobile));
        if (input.mobiles.some((mobile) => !existingMobiles.has(mobile))) {
          stateConflict('Existing Super Admin mobiles do not match the requested state.');
        }
        return {
          adminUserIds: superAdmins.map(({ id }) => id),
          createdCount: 0,
          updatedCount: 0,
        };
      }

      const existing = superAdmins[0];
      if (existing === undefined) stateConflict('The existing Super Admin is unavailable.');
      const [firstMobile, secondMobile] = input.mobiles;
      if (existing.mobile !== null && existing.mobile !== firstMobile) {
        stateConflict('The existing Super Admin mobile conflicts with the requested state.');
      }

      const conflictingUsers = await transaction.adminUser.findMany({
        where: { mobile: { in: [...input.mobiles] }, id: { not: existing.id } },
        select: { id: true },
      });
      if (conflictingUsers.length !== 0) {
        stateConflict('A requested mobile already belongs to another Admin identity.');
      }

      let updatedCount = 0;
      if (existing.mobile === null) {
        await transaction.adminUser.update({
          where: { id: existing.id },
          data: { mobile: firstMobile },
        });
        updatedCount = 1;
      }

      const adminUserIds = [existing.id];
      let createdCount = 0;
      if (secondMobile !== undefined) {
        const created = await transaction.adminUser.create({
          data: {
            mobile: secondMobile,
            roles: { create: { roleId: role.id } },
          },
          select: { id: true },
        });
        adminUserIds.push(created.id);
        createdCount = 1;
      }

      return { adminUserIds, createdCount, updatedCount };
    },
    { maxWait: 10_000, timeout: 15_000 },
  );
}
