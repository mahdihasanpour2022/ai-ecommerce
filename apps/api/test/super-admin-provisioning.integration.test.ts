import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';

import { PrismaPg } from '@prisma/adapter-pg';

import {
  provisionMobileSuperAdmins,
  ProvisioningError,
  SUPER_ADMIN_ROLE_CODE,
} from '../src/administration/super-admin-provisioning.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const SYSTEM_ROLE_ID = '00000000-0000-4000-8000-000000000001';
const REQUIRED_PERMISSION_CODES = [
  'admin.access',
  'admin.access.manage',
  'catalog.read',
  'catalog.manage',
  'inventory.update',
  'product.media.manage',
  'settings.price.display.unit.update',
] as const;
const FIRST_MOBILE = '+989217101700';
const SECOND_MOBILE = '+989121234567';

void describe(
  'mobile Super Admin PostgreSQL provisioning invariants',
  { skip: testDatabaseUrl === undefined, concurrency: 1 },
  () => {
    let prisma: PrismaClient;
    let roleId: string;

    // دادهٔ مرجع لازم فرمان را در پایگاه‌دادهٔ disposable به وضعیت معتبر می‌رساند.
    async function ensureReferenceState(): Promise<void> {
      const role = await prisma.role.upsert({
        where: { code: SUPER_ADMIN_ROLE_CODE },
        update: {},
        create: { id: SYSTEM_ROLE_ID, code: SUPER_ADMIN_ROLE_CODE },
      });
      roleId = role.id;

      for (const [index, code] of REQUIRED_PERMISSION_CODES.entries()) {
        const permission = await prisma.permission.upsert({
          where: { code },
          update: {},
          create: {
            id: `00000000-0000-4000-8000-${String(index + 101).padStart(12, '0')}`,
            code,
          },
        });
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId, permissionId: permission.id } },
          update: {},
          create: { roleId, permissionId: permission.id },
        });
      }
    }

    async function createSuperAdmin(mobile: string | null = null) {
      return prisma.adminUser.create({
        data: {
          mobile,
          email: mobile === null ? 'legacy-admin@example.invalid' : null,
          username: mobile === null ? 'legacy_admin' : null,
          displayName: mobile === null ? 'Legacy Admin' : null,
          passwordHash: mobile === null ? 'legacy-hash' : null,
          roles: { create: { roleId } },
        },
      });
    }

    void before(async () => {
      assert.ok(testDatabaseUrl);
      prisma = new PrismaClient({
        adapter: new PrismaPg({ connectionString: testDatabaseUrl }),
      });
      await prisma.$connect();
      await ensureReferenceState();
    });

    void beforeEach(async () => {
      await prisma.adminUser.deleteMany();
      await ensureReferenceState();
    });

    void after(async () => {
      await prisma.$disconnect();
    });

    void test('attaches one mobile to the unique legacy Super Admin', async () => {
      const legacy = await createSuperAdmin();
      const result = await provisionMobileSuperAdmins(prisma, { mobiles: [FIRST_MOBILE] });

      assert.deepEqual(result, {
        adminUserIds: [legacy.id],
        createdCount: 0,
        updatedCount: 1,
      });
      assert.equal((await prisma.adminUser.findUniqueOrThrow({ where: { id: legacy.id } })).mobile, FIRST_MOBILE);
      assert.equal(await prisma.adminUser.count(), 1);
    });

    void test('attaches the first mobile and creates a second mobile-only Super Admin', async () => {
      const legacy = await createSuperAdmin();
      const result = await provisionMobileSuperAdmins(prisma, {
        mobiles: [FIRST_MOBILE, SECOND_MOBILE],
      });
      const created = await prisma.adminUser.findUniqueOrThrow({
        where: { mobile: SECOND_MOBILE },
        include: { roles: true },
      });

      assert.equal(result.createdCount, 1);
      assert.equal(result.updatedCount, 1);
      assert.deepEqual(new Set(result.adminUserIds), new Set([legacy.id, created.id]));
      assert.equal(created.email, null);
      assert.equal(created.username, null);
      assert.equal(created.passwordHash, null);
      assert.deepEqual(created.roles.map(({ roleId: assignedRoleId }) => assignedRoleId), [roleId]);
    });

    void test('is idempotent when the requested two-mobile state already exists', async () => {
      await createSuperAdmin();
      const input = { mobiles: [FIRST_MOBILE, SECOND_MOBILE] } as const;
      const first = await provisionMobileSuperAdmins(prisma, input);
      const repeated = await provisionMobileSuperAdmins(prisma, input);

      assert.deepEqual(new Set(repeated.adminUserIds), new Set(first.adminUserIds));
      assert.equal(repeated.createdCount, 0);
      assert.equal(repeated.updatedCount, 0);
      assert.equal(await prisma.adminUser.count(), 2);
    });

    void test('rolls back on a requested-mobile conflict', async () => {
      const legacy = await createSuperAdmin();
      await prisma.adminUser.create({ data: { mobile: FIRST_MOBILE } });

      await assert.rejects(
        provisionMobileSuperAdmins(prisma, { mobiles: [FIRST_MOBILE] }),
        (error: unknown) =>
          error instanceof ProvisioningError && error.code === 'STATE_CONFLICT',
      );
      assert.equal((await prisma.adminUser.findUniqueOrThrow({ where: { id: legacy.id } })).mobile, null);
    });

    void test('rejects more than two existing Super Admins without changing them', async () => {
      await createSuperAdmin(FIRST_MOBILE);
      await createSuperAdmin(SECOND_MOBILE);
      await createSuperAdmin('+989351234567');

      await assert.rejects(
        provisionMobileSuperAdmins(prisma, { mobiles: [FIRST_MOBILE, SECOND_MOBILE] }),
        (error: unknown) =>
          error instanceof ProvisioningError && error.code === 'STATE_CONFLICT',
      );
      assert.equal(await prisma.adminUser.count(), 3);
    });
  },
);
