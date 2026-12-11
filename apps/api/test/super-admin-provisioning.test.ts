import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { runProvisionSuperAdminsCli } from '../src/administration/provision-super-admins.js';
import {
  parseSuperAdminMobileInput,
  ProvisioningError,
} from '../src/administration/super-admin-provisioning.js';

void describe('mobile Super Admin provisioning boundary', () => {
  void test('canonicalizes one or two environment mobiles and rejects duplicates', () => {
    assert.deepEqual(
      parseSuperAdminMobileInput({ ADMIN_SUPER_ADMIN_MOBILE_1: ' ۰۹۲۱۷۱۰۱۷۰۰ ' }),
      { mobiles: ['+989217101700'] },
    );
    assert.deepEqual(
      parseSuperAdminMobileInput({
        ADMIN_SUPER_ADMIN_MOBILE_1: '09217101700',
        ADMIN_SUPER_ADMIN_MOBILE_2: '00989121234567',
      }),
      { mobiles: ['+989217101700', '+989121234567'] },
    );
    assert.throws(
      () =>
        parseSuperAdminMobileInput({
          ADMIN_SUPER_ADMIN_MOBILE_1: '09217101700',
          ADMIN_SUPER_ADMIN_MOBILE_2: '+989217101700',
        }),
      (error: unknown) => error instanceof ProvisioningError && error.code === 'INVALID_INPUT',
    );
  });

  void test('consumes mobile variables and emits no mobile value', async () => {
    const environment: NodeJS.ProcessEnv = {
      DATABASE_URL: 'postgresql://local-user@localhost:5432/local-test',
      ADMIN_SUPER_ADMIN_MOBILE_1: '09217101700',
    };
    const stdout: string[] = [];
    const stderr: string[] = [];

    const exitCode = await runProvisionSuperAdminsCli({
      argv: [],
      environment,
      io: { stdout: (message) => stdout.push(message), stderr: (message) => stderr.push(message) },
      provision: () =>
        Promise.resolve({ adminUserIds: ['safe-id'], createdCount: 0, updatedCount: 1 }),
    });

    assert.equal(exitCode, 0);
    assert.equal(environment.ADMIN_SUPER_ADMIN_MOBILE_1, undefined);
    assert.deepEqual(stderr, []);
    assert.doesNotMatch(stdout.join(' '), /09217101700|\+989217101700/u);
  });

  void test('rejects arguments before provisioning and returns a fixed safe failure', async () => {
    const environment: NodeJS.ProcessEnv = {
      DATABASE_URL: 'postgresql://local-user@localhost:5432/local-test',
      ADMIN_SUPER_ADMIN_MOBILE_1: '09217101700',
    };
    const stderr: string[] = [];

    const exitCode = await runProvisionSuperAdminsCli({
      argv: ['--mobile'],
      environment,
      io: { stdout: () => undefined, stderr: (message) => stderr.push(message) },
      provision: () => Promise.reject(new Error('must not run')),
    });

    assert.equal(exitCode, 1);
    assert.deepEqual(stderr, ['Provisioning failed: required input is invalid.']);
    assert.equal(environment.ADMIN_SUPER_ADMIN_MOBILE_1, undefined);
  });
});
