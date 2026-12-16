import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { after, before, describe, test } from 'node:test';

import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Response } from 'supertest';
import type { App } from 'supertest/types';

import { AppModule } from '../src/app.module.js';
import { configureApplication } from '../src/application.js';
import { ACCESS_COOKIE_NAME } from '../src/authentication/authentication.constants.js';
import { AuthenticationCrypto } from '../src/authentication/authentication.crypto.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestEnvironment } from './test-environment.js';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const allowedOrigin = 'http://localhost:3001';

interface SessionHeaders {
  readonly accessCookie: string;
  readonly csrfToken: string;
  readonly adminUserId: string;
  readonly sessionId: string;
}

interface ErrorBody {
  readonly code: string;
}

interface AccessBody {
  readonly id: string;
  readonly mobile: string;
  readonly role: 'ADMIN' | 'SUPER_ADMIN';
  readonly createdAt: string;
}

function server(app: INestApplication): App {
  return app.getHttpServer() as App;
}

function responseBody<T>(response: Response): T {
  const envelope = response.body as {
    hasError: boolean;
    result: T | null;
    singleResult: T | null;
  };
  return (envelope.hasError ? envelope : (envelope.singleResult ?? envelope.result)) as T;
}

function uniqueMobile(): string {
  const suffix = Number(
    BigInt(`0x${randomUUID().replaceAll('-', '').slice(0, 12)}`) % 1_000_000_000n,
  );
  return `+989${String(suffix).padStart(9, '0')}`;
}

void describe(
  'Admin access management HTTP contract',
  { skip: testDatabaseUrl === undefined, concurrency: 1 },
  () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let crypto: AuthenticationCrypto;
    let superAdmin: SessionHeaders;
    const createdAdminIds: string[] = [];

    async function createSession(roleCode: 'ADMIN' | 'SUPER_ADMIN'): Promise<SessionHeaders> {
      const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
      const admin = await prisma.adminUser.create({
        data: { mobile: uniqueMobile(), roles: { create: { roleId: role.id } } },
        select: { id: true },
      });
      createdAdminIds.push(admin.id);
      const credentials = await crypto.issueLoginCredentials(admin.id);
      const now = new Date();
      await prisma.authSession.create({
        data: {
          id: credentials.sessionId,
          adminUserId: admin.id,
          csrfTokenHash: credentials.csrfTokenHash,
          expiresAt: credentials.sessionExpiresAt,
          createdAt: now,
          lastUsedAt: now,
          refreshThrottle: { create: { windowStartedAt: null, attemptCount: 0 } },
        },
      });
      return {
        accessCookie: `${ACCESS_COOKIE_NAME}=${credentials.accessToken}`,
        csrfToken: credentials.csrfToken,
        adminUserId: admin.id,
        sessionId: credentials.sessionId,
      };
    }

    function withAuthorization(testRequest: request.Test, session: SessionHeaders): request.Test {
      return testRequest
        .set('Cookie', session.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', session.csrfToken);
    }

    function postAccess(session = superAdmin): request.Test {
      return withAuthorization(request(server(app)).post('/api/v1/admin-access'), session);
    }

    function deleteAccess(id: string, session = superAdmin): request.Test {
      return withAuthorization(request(server(app)).delete(`/api/v1/admin-access/${id}`), session);
    }

    void before(async () => {
      assert.ok(testDatabaseUrl);
      const environment = createTestEnvironment('test', { DATABASE_URL: testDatabaseUrl });
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule.forRoot(environment)],
      }).compile();
      app = moduleRef.createNestApplication({ logger: false });
      configureApplication(app, environment);
      await app.init();
      prisma = moduleRef.get(PrismaService);
      crypto = moduleRef.get(AuthenticationCrypto);
      superAdmin = await createSession('SUPER_ADMIN');
    });

    void after(async () => {
      await prisma.refreshToken.deleteMany({
        where: { session: { adminUserId: { in: createdAdminIds } } },
      });
      await prisma.authSession.deleteMany({ where: { adminUserId: { in: createdAdminIds } } });
      await prisma.adminOtpChallenge.deleteMany({
        where: { adminUserId: { in: createdAdminIds } },
      });
      await prisma.adminUser.deleteMany({ where: { id: { in: createdAdminIds } } });
      await app.close();
    });

    void test('allows Super Admin to list, create, and revoke ADMIN access atomically', async () => {
      const mobile = uniqueMobile();
      const createdResponse = await postAccess().send({ mobile }).expect(201);
      const created = responseBody<AccessBody>(createdResponse);
      createdAdminIds.push(created.id);
      assert.equal(created.mobile, mobile);
      assert.equal(created.role, 'ADMIN');

      const listedResponse = await request(server(app))
        .get('/api/v1/admin-access')
        .set('Cookie', superAdmin.accessCookie)
        .expect(200)
        .expect('Cache-Control', 'no-store');
      const listed = responseBody<AccessBody[]>(listedResponse);
      assert.ok(listed.some(({ id, role }) => id === created.id && role === 'ADMIN'));
      assert.ok(
        listed.some(
          ({ id, role }) => id === superAdmin.adminUserId && role === 'SUPER_ADMIN',
        ),
      );
      assert.deepEqual(
        [...listed].sort((left, right) =>
          right.createdAt.localeCompare(left.createdAt) || right.id.localeCompare(left.id),
        ),
        listed,
      );

      const targetSession = await createSession('ADMIN');
      const challenge = await prisma.adminOtpChallenge.create({
        data: {
          adminUserId: targetSession.adminUserId,
          flowTokenHash: randomBytes(32),
          otpDigest: randomBytes(32),
          expiresAt: new Date(Date.now() + 300_000),
          resendAvailableAt: new Date(Date.now() + 60_000),
        },
        select: { id: true },
      });
      await deleteAccess(targetSession.adminUserId).expect(200);
      assert.ok(
        (await prisma.adminUser.findUniqueOrThrow({ where: { id: targetSession.adminUserId } }))
          .disabledAt,
      );
      assert.ok(
        (await prisma.authSession.findUniqueOrThrow({ where: { id: targetSession.sessionId } }))
          .revokedAt,
      );
      assert.ok(
        (await prisma.adminOtpChallenge.findUniqueOrThrow({ where: { id: challenge.id } }))
          .invalidatedAt,
      );
      await request(server(app))
        .get('/api/v1/admin-access')
        .set('Cookie', targetSession.accessCookie)
        .expect(401);
    });

    void test('rejects all three operations for an ordinary ADMIN', async () => {
      const admin = await createSession('ADMIN');
      await request(server(app))
        .get('/api/v1/admin-access')
        .set('Cookie', admin.accessCookie)
        .expect(403)
        .expect((response: Response) =>
          assert.equal(responseBody<ErrorBody>(response).code, 'INSUFFICIENT_PERMISSION'),
        );
      await postAccess(admin)
        .send({ mobile: uniqueMobile() })
        .expect(403)
        .expect((response: Response) =>
          assert.equal(responseBody<ErrorBody>(response).code, 'INSUFFICIENT_PERMISSION'),
        );
      await deleteAccess(superAdmin.adminUserId, admin)
        .expect(403)
        .expect((response: Response) =>
          assert.equal(responseBody<ErrorBody>(response).code, 'INSUFFICIENT_PERMISSION'),
        );
    });

    void test('returns a stable conflict for active duplicates and re-enables revoked identity', async () => {
      const role = await prisma.role.findUniqueOrThrow({ where: { code: 'ADMIN' } });
      const mobile = uniqueMobile();
      const admin = await prisma.adminUser.create({
        data: { mobile, roles: { create: { roleId: role.id } } },
        select: { id: true },
      });
      createdAdminIds.push(admin.id);
      await postAccess()
        .send({ mobile })
        .expect(409)
        .expect((response: Response) =>
          assert.equal(responseBody<ErrorBody>(response).code, 'ADMIN_ACCESS_ALREADY_EXISTS'),
        );

      await prisma.adminUser.update({
        where: { id: admin.id },
        data: { disabledAt: new Date() },
      });
      const reenabled = responseBody<AccessBody>(
        await postAccess().send({ mobile: ` ${mobile} ` }).expect(201),
      );
      assert.equal(reenabled.id, admin.id);
      assert.equal(reenabled.role, 'ADMIN');
      assert.equal(
        (await prisma.adminUser.findUniqueOrThrow({ where: { id: admin.id } })).disabledAt,
        null,
      );
    });

    void test('never revokes a SUPER_ADMIN through this feature', async () => {
      await deleteAccess(superAdmin.adminUserId)
        .expect(409)
        .expect((response: Response) =>
          assert.equal(
            responseBody<ErrorBody>(response).code,
            'SUPER_ADMIN_OPERATION_RESTRICTED',
          ),
        );
    });
  },
);
