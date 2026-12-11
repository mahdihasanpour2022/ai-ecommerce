import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, test } from 'node:test';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request, { type Response } from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApplication } from '../src/application';
import { AdminOtpService } from '../src/authentication/admin-otp.service';
import { AuthenticationError } from '../src/authentication/authentication.errors';
import { PrismaService } from '../src/database/prisma.service';
import { OTP_SENDER, type OtpSender, type SendOtpCommand, type SendOtpOutcome } from '../src/otp/otp-sender';
import { createTestEnvironment } from './test-environment';

const databaseUrl = process.env.TEST_DATABASE_URL;
const origin = 'http://localhost:3001';

class FakeSender implements OtpSender {
  readonly commands: SendOtpCommand[] = [];
  async send(command: SendOtpCommand): Promise<SendOtpOutcome> { this.commands.push(command); return { status: 'ACCEPTED' }; }
}

function server(app: INestApplication): App { return app.getHttpServer() as App; }
function cookie(response: Response, name: string): string {
  const values = (response.headers as Record<string, unknown>)['set-cookie'];
  assert.ok(Array.isArray(values));
  const found = values.find((value) => typeof value === 'string' && value.startsWith(`${name}=`));
  assert.equal(typeof found, 'string');
  return (found as string).split(';')[0] as string;
}

void describe('Admin OTP authentication contract', { skip: databaseUrl === undefined, concurrency: 1 }, () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let sender: FakeSender;
  let service: AdminOtpService;
  const createdAdminIds: string[] = [];

  void beforeEach(async () => {
    sender = new FakeSender();
    const environment = createTestEnvironment('test', { DATABASE_URL: databaseUrl });
    const moduleRef = await Test.createTestingModule({ imports: [AppModule.forRoot(environment)] }).overrideProvider(OTP_SENDER).useValue(sender).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApplication(app, environment);
    await app.init();
    prisma = moduleRef.get(PrismaService);
    service = moduleRef.get(AdminOtpService);
  });

  void afterEach(async () => {
    await prisma.refreshToken.deleteMany({ where: { session: { adminUserId: { in: createdAdminIds } } } });
    await prisma.authSession.deleteMany({ where: { adminUserId: { in: createdAdminIds } } });
    await prisma.adminOtpChallenge.deleteMany({ where: { adminUserId: { in: createdAdminIds } } });
    await prisma.adminUser.deleteMany({ where: { id: { in: createdAdminIds } } });
    createdAdminIds.length = 0;
    await app.close();
  });

  async function createAdmin(mobile: string, disabled = false): Promise<string> {
    const role = await prisma.role.findUniqueOrThrow({ where: { code: 'SUPER_ADMIN' } });
    const admin = await prisma.adminUser.create({ data: { mobile, displayName: null, disabledAt: disabled ? new Date() : null, roles: { create: { roleId: role.id } } } });
    createdAdminIds.push(admin.id);
    return admin.id;
  }
  function uniqueMobile(): string {
    const digits = Number(BigInt(`0x${randomUUID().replaceAll('-', '').slice(0, 12)}`) % 1_000_000_000n);
    return `+989${String(digits).padStart(9, '0')}`;
  }
  const post = (path: string) => request(server(app)).post(`/api/v1/auth/${path}`).set('Origin', origin).set('Sec-Fetch-Site', 'same-origin');

  void test('dispatches only for eligible Admins and exposes the documented flow contract', async () => {
    const eligibleMobile = uniqueMobile();
    const deniedMobile = uniqueMobile();
    await createAdmin(eligibleMobile);
    const accepted = await post('otp/request').send({ mobile: eligibleMobile }).expect(200);
    assert.equal(sender.commands.length, 1);
    assert.equal(accepted.body.singleResult.stage, 'OTP_PENDING');
    assert.match(cookie(accepted, 'admin_otp_flow'), /admin_otp_flow=/u);
    const denied = await post('otp/request').send({ mobile: deniedMobile }).expect(403);
    assert.equal(denied.body.code, 'ADMIN_ACCESS_REQUIRED');
    assert.equal(sender.commands.length, 1);
    assert.equal(
      await prisma.adminOtpChallenge.count({ where: { adminUser: { mobile: eligibleMobile } } }),
      1,
    );
    const document = await request(server(app)).get('/api/docs-json').expect(200);
    assert.ok('/api/v1/auth/otp/request' in document.body.paths);
    assert.ok('/api/v1/auth/otp/verify' in document.body.paths);
    assert.ok('/api/v1/auth/otp/flow' in document.body.paths);
  });

  void test('creates the existing Admin session and rejects invalid, expired, and consumed codes', async () => {
    const authenticatedMobile = uniqueMobile();
    await createAdmin(authenticatedMobile);
    const requested = await post('otp/request').send({ mobile: authenticatedMobile }).expect(200);
    const flow = cookie(requested, 'admin_otp_flow');
    await post('otp/verify').set('Cookie', flow).send({ code: '000000' }).expect(422);
    const verified = await post('otp/verify').set('Cookie', flow).send({ code: sender.commands[0]?.code }).expect(200);
    assert.equal(verified.body.singleResult.admin.mobile, authenticatedMobile);
    assert.match(cookie(verified, 'admin_access_token'), /admin_access_token=/u);
    await post('otp/verify').set('Cookie', flow).send({ code: sender.commands[0]?.code }).expect(401);

    const expiredMobile = uniqueMobile();
    await createAdmin(expiredMobile);
    const expiring = await post('otp/request').send({ mobile: expiredMobile }).expect(200);
    const expiredFlow = cookie(expiring, 'admin_otp_flow');
    await prisma.adminOtpChallenge.updateMany({ where: { adminUser: { mobile: expiredMobile } }, data: { expiresAt: new Date(Date.now() - 1) } });
    await post('otp/verify').set('Cookie', expiredFlow).send({ code: sender.commands[1]?.code }).expect(410);
  });

  void test('enforces durable mobile throttling and rechecks revoked access at verification', async () => {
    const throttledMobile = uniqueMobile();
    await createAdmin(throttledMobile);
    const start = new Date('2026-01-01T00:00:00.000Z');
    for (let index = 0; index < 3; index += 1) await service.request(throttledMobile, new Date(start.getTime() + index * 121_000));
    await assert.rejects(service.request(throttledMobile, new Date(start.getTime() + 3 * 121_000)), (error: unknown) => error instanceof AuthenticationError && error.code === 'AUTH_RATE_LIMITED');

    const revokedMobile = uniqueMobile();
    const revokedAdminId = await createAdmin(revokedMobile);
    const requested = await post('otp/request').send({ mobile: revokedMobile }).expect(200);
    await prisma.adminUser.update({ where: { mobile: revokedMobile }, data: { disabledAt: new Date() } });
    await post('otp/verify').set('Cookie', cookie(requested, 'admin_otp_flow')).send({ code: sender.commands.at(-1)?.code }).expect(403);
    assert.equal(await prisma.authSession.count({ where: { adminUserId: revokedAdminId } }), 0);
  });
});
