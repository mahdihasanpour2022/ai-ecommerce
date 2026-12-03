import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';
import { Test } from '@nestjs/testing';
import * as argon2 from 'argon2';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApplication } from '../src/application.js';
import { ACCESS_COOKIE_NAME } from '../src/authentication/authentication.constants.js';
import { LoginSecurity } from '../src/authentication/login-security.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestEnvironment } from './test-environment.js';
const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const allowedOrigin = 'http://localhost:3001';
function server(app) {
    return app.getHttpServer();
}
function responseBody(response) {
    const value = response.body;
    if (typeof value !== 'object' || value === null || !('hasError' in value))
        return value;
    const envelope = value;
    return (envelope.hasError ? envelope : (envelope.singleResult ?? envelope.result));
}
function responseCookies(response) {
    const value = response.headers['set-cookie'];
    assert.ok(Array.isArray(value));
    return value;
}
function cookiePair(cookies, name) {
    const cookie = cookies.find((candidate) => candidate.startsWith(`${name}=`));
    assert.ok(cookie);
    return cookie.slice(0, cookie.indexOf(';'));
}
void describe('catalog price display-setting PostgreSQL and HTTP contracts', { skip: testDatabaseUrl === undefined, concurrency: 1 }, () => {
    let app;
    let prisma;
    let loginSecurity;
    let superAdmin;
    async function clearCatalog() {
        await prisma.$transaction(async (transaction) => {
            await transaction.productImage.deleteMany();
            await transaction.inventory.deleteMany();
            await transaction.productVariant.deleteMany();
            await transaction.product.deleteMany();
            await transaction.category.deleteMany();
            await transaction.productImageCleanup.deleteMany();
        });
    }
    async function clearAll() {
        await clearCatalog();
        await prisma.authSession.deleteMany();
        await prisma.adminLoginThrottle.deleteMany();
        await prisma.adminUser.deleteMany();
        await prisma.role.deleteMany({ where: { code: { startsWith: 'TEST_SETTING_' } } });
        await prisma.priceDisplaySetting.upsert({
            where: { id: 1 },
            create: { id: 1, unit: 'TOMAN' },
            update: { unit: 'TOMAN' },
        });
        loginSecurity.resetForTests();
    }
    async function createSession(roleCode = 'SUPER_ADMIN') {
        const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
        const password = '654321';
        const email = `setting-${randomUUID()}@example.invalid`;
        const admin = await prisma.adminUser.create({
            data: {
                email,
                username: `u_${randomUUID().replaceAll('-', '').slice(0, 18)}`,
                displayName: 'Price Setting Contract Admin',
                passwordHash: await argon2.hash(password, {
                    type: argon2.argon2id,
                    memoryCost: 65_536,
                    timeCost: 3,
                    parallelism: 1,
                    hashLength: 32,
                }),
                roles: { create: { roleId: role.id } },
            },
            select: { id: true },
        });
        const login = await request(server(app))
            .post('/api/v1/auth/login')
            .set('Origin', allowedOrigin)
            .set('Sec-Fetch-Site', 'same-origin')
            .send({ identifier: email, password })
            .expect(200);
        const session = await prisma.authSession.findFirstOrThrow({
            where: { adminUserId: admin.id },
            select: { id: true },
        });
        return {
            accessCookie: cookiePair(responseCookies(login), ACCESS_COOKIE_NAME),
            csrfToken: responseBody(login).csrfToken,
            adminUserId: admin.id,
            sessionId: session.id,
        };
    }
    function updateSetting(body, session = superAdmin) {
        return request(server(app))
            .put('/api/v1/admin/catalog/settings/price-display-unit')
            .set('Cookie', session.accessCookie)
            .set('Origin', allowedOrigin)
            .set('Sec-Fetch-Site', 'same-origin')
            .set('X-CSRF-Token', session.csrfToken)
            .send(body);
    }
    async function createCanonicalVariant() {
        return prisma.$transaction(async (transaction) => {
            const category = await transaction.category.create({
                data: { name: 'Price setting test', nameKey: randomUUID() },
                select: { id: true },
            });
            const product = await transaction.product.create({
                data: {
                    name: 'Canonical price product',
                    originalPriceRial: 987650n,
                    categoryId: category.id,
                },
                select: { id: true },
            });
            const variant = await transaction.productVariant.create({
                data: {
                    productId: product.id,
                    sku: `PRICE-${randomUUID()}`.toUpperCase(),
                    size: null,
                    sizeKey: null,
                    color: null,
                    colorKey: null,
                },
                select: { id: true },
            });
            await transaction.inventory.create({ data: { variantId: variant.id } });
            return product.id;
        });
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
        loginSecurity = moduleRef.get(LoginSecurity);
        await clearAll();
        superAdmin = await createSession();
    });
    void beforeEach(async () => {
        await clearCatalog();
        await prisma.priceDisplaySetting.update({ where: { id: 1 }, data: { unit: 'TOMAN' } });
    });
    void after(async () => {
        await clearAll();
        await app.close();
    });
    void test('returns the exact current Toman-default setting publicly and to Admin', async () => {
        const publicRead = await request(server(app))
            .get('/api/v1/catalog/settings/price-display-unit')
            .expect(200);
        assert.deepEqual(responseBody(publicRead), { unit: 'TOMAN' });
        assert.deepEqual(Object.keys(responseBody(publicRead)), ['unit']);
        const protectedRead = await request(server(app))
            .get('/api/v1/admin/catalog/settings/price-display-unit')
            .set('Cookie', superAdmin.accessCookie)
            .expect(200)
            .expect('Cache-Control', 'no-store');
        assert.deepEqual(responseBody(protectedRead), { unit: 'TOMAN' });
    });
    void test('sets either unit and the same unit without changing canonical Product prices', async () => {
        const productId = await createCanonicalVariant();
        const original = await prisma.product.findUniqueOrThrow({
            where: { id: productId },
            select: { originalPriceRial: true },
        });
        for (const unit of ['RIAL', 'RIAL', 'TOMAN']) {
            const response = await updateSetting({ unit }).expect(200);
            assert.deepEqual(responseBody(response), { unit });
            assert.deepEqual(Object.keys(responseBody(response)), ['unit']);
        }
        assert.deepEqual(await prisma.product.findUniqueOrThrow({
            where: { id: productId },
            select: { originalPriceRial: true },
        }), original);
    });
    void test('rejects invalid bodies without changing the singleton', async () => {
        for (const body of [{}, { unit: 'rial' }, { unit: 'USD' }, { unit: 'RIAL', id: 1 }]) {
            await updateSetting(body)
                .expect(400)
                .expect((response) => assert.equal(responseBody(response).code, 'VALIDATION_FAILED'));
        }
        assert.deepEqual(await prisma.priceDisplaySetting.findUniqueOrThrow({
            where: { id: 1 },
            select: { unit: true },
        }), { unit: 'TOMAN' });
    });
    void test('enforces protected authentication, exact permissions, CSRF, and current state', async () => {
        await request(server(app))
            .get('/api/v1/admin/catalog/settings/price-display-unit')
            .expect(401);
        await request(server(app)).get('/api/v1/catalog/settings/price-display-unit').expect(200);
        const wrongPermissions = await prisma.permission.findMany({
            where: { code: { in: ['admin.access', 'catalog.read'] } },
            select: { id: true },
        });
        assert.equal(wrongPermissions.length, 2);
        await prisma.role.create({
            data: {
                code: 'TEST_SETTING_NO_ACCESS',
                permissions: { create: wrongPermissions.map(({ id }) => ({ permissionId: id })) },
            },
        });
        const insufficient = await createSession('TEST_SETTING_NO_ACCESS');
        await request(server(app))
            .get('/api/v1/admin/catalog/settings/price-display-unit')
            .set('Cookie', insufficient.accessCookie)
            .expect(200);
        await updateSetting({ unit: 'RIAL' }, insufficient)
            .expect(403)
            .expect((response) => assert.equal(responseBody(response).code, 'INSUFFICIENT_PERMISSION'));
        await request(server(app))
            .put('/api/v1/admin/catalog/settings/price-display-unit')
            .set('Cookie', superAdmin.accessCookie)
            .set('Origin', allowedOrigin)
            .set('Sec-Fetch-Site', 'same-origin')
            .send({ unit: 'RIAL' })
            .expect(403)
            .expect((response) => assert.equal(responseBody(response).code, 'CSRF_VALIDATION_FAILED'));
        await prisma.adminUser.update({
            where: { id: superAdmin.adminUserId },
            data: { disabledAt: new Date() },
        });
        await updateSetting({ unit: 'RIAL' })
            .expect(401)
            .expect((response) => assert.equal(responseBody(response).code, 'ACCOUNT_DISABLED'));
        await prisma.adminUser.update({
            where: { id: superAdmin.adminUserId },
            data: { disabledAt: null },
        });
        await prisma.authSession.update({
            where: { id: superAdmin.sessionId },
            data: { revokedAt: new Date() },
        });
        await updateSetting({ unit: 'RIAL' })
            .expect(401)
            .expect((response) => assert.equal(responseBody(response).code, 'AUTHENTICATION_REQUIRED'));
    });
    void test('publishes exact protected and public OpenAPI contracts', async () => {
        const response = await request(server(app)).get('/api/docs-json').expect(200);
        const document = responseBody(response);
        const protectedPath = document.paths['/api/v1/admin/catalog/settings/price-display-unit'];
        const publicRead = document.paths['/api/v1/catalog/settings/price-display-unit']?.get;
        assert.ok(protectedPath?.get);
        assert.ok(protectedPath.put);
        assert.ok(publicRead);
        assert.deepEqual(protectedPath.get.security, [{ adminAccess: [] }]);
        assert.deepEqual(protectedPath.put.security, [{ adminAccess: [] }]);
        assert.equal(publicRead.security, undefined);
        assert.deepEqual(Object.keys(protectedPath.get.responses ?? {}).sort(), [
            '200',
            '401',
            '403',
            '500',
        ]);
        assert.deepEqual(Object.keys(protectedPath.put.responses ?? {}).sort(), [
            '200',
            '400',
            '401',
            '403',
            '500',
        ]);
        assert.deepEqual(Object.keys(publicRead.responses ?? {}).sort(), ['200', '500']);
        assert.deepEqual(protectedPath.get.parameters ?? [], []);
        assert.ok(protectedPath.put.parameters?.some(({ name, in: location }) => name === 'X-CSRF-Token' && location === 'header'));
        assert.deepEqual(publicRead.parameters ?? [], []);
        assert.equal(protectedPath.put.requestBody?.content?.['application/json']?.schema?.$ref, '#/components/schemas/UpdatePriceDisplaySettingRequestDto');
        const requestSchema = document.components.schemas.UpdatePriceDisplaySettingRequestDto;
        const responseSchema = document.components.schemas.PriceDisplaySettingResponseDto;
        for (const schema of [requestSchema, responseSchema]) {
            assert.deepEqual(schema?.required, ['unit']);
            assert.deepEqual(schema?.properties?.unit, {
                type: 'string',
                enum: ['RIAL', 'TOMAN'],
            });
        }
        assert.match(JSON.stringify(protectedPath.put), /settings\.price\.display\.unit\.update/u);
        assert.match(JSON.stringify(protectedPath.put), /VALIDATION_FAILED/u);
    });
});
