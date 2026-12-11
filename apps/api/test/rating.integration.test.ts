import assert from 'node:assert/strict';
import { randomInt, randomUUID } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';

import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as argon2 from 'argon2';
import request from 'supertest';
import type { Response } from 'supertest';
import type { App } from 'supertest/types';

import { AppModule } from '../src/app.module.js';
import { configureApplication } from '../src/application.js';
import { ACCESS_COOKIE_NAME } from '../src/authentication/authentication.constants.js';
import { LoginSecurity } from '../src/authentication/login-security.js';
import {
  CUSTOMER_ACCESS_COOKIE_NAME,
} from '../src/customer-authentication/customer-authentication.constants.js';
import { CustomerSessionCrypto } from '../src/customer-authentication/customer-session.crypto.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { OrderItemStatus, OrderStatus, ProductStatus } from '../src/generated/prisma/enums.js';
import { createTestEnvironment } from './test-environment.js';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const allowedOrigin = 'http://localhost:3001';

interface CustomerCredential {
  readonly id: string;
  readonly accessCookie: string;
  readonly csrfToken: string;
}

interface AdminCredential {
  readonly id: string;
  readonly accessCookie: string;
}

interface ProductFixture {
  readonly id: string;
  readonly variantId: string;
}

interface ErrorEnvelope {
  readonly statusCode: number;
  readonly hasError: true;
  readonly code: string;
}

interface RatingMutation {
  readonly productId: string;
  readonly score: number;
}

interface ProductSummary {
  readonly id: string;
  readonly rate: { readonly rateScore: number; readonly rateCount: number };
}

interface PageEnvelope<T> {
  readonly result: readonly T[];
}

function server(app: INestApplication): App {
  return app.getHttpServer() as App;
}

function body<T>(response: Response): T {
  return response.body as T;
}

void describe(
  'Product rating PostgreSQL and HTTP acceptance contracts',
  { skip: testDatabaseUrl === undefined, concurrency: 1 },
  () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let sessionCrypto: CustomerSessionCrypto;
    let loginSecurity: LoginSecurity;
    let admin: AdminCredential;

    // داده‌های هر سناریو را با ترتیب وابستگی پاک می‌کند تا قیود واقعی دیتابیس حفظ شوند.
    async function cleanupDomain(): Promise<void> {
      await prisma.customerAuthSessionRefreshThrottle.deleteMany();
      await prisma.customerRefreshToken.deleteMany();
      await prisma.customerAuthSession.deleteMany();
      await prisma.productRating.deleteMany();
      await prisma.orderItem.deleteMany();
      await prisma.order.deleteMany();
      await prisma.customer.deleteMany();
      await prisma.$transaction(async (transaction) => {
        await transaction.productImage.deleteMany();
        await transaction.inventory.deleteMany();
        await transaction.productVariant.deleteMany();
        await transaction.product.deleteMany();
        await transaction.category.deleteMany();
      });
    }

    // نشست واقعی مشتری را بدون وابستگی آزمون امتیاز به جریان OTP ایجاد می‌کند.
    async function customer(): Promise<CustomerCredential> {
      const created = await prisma.customer.create({
        data: {
          mobile: `+989${randomInt(100_000_000, 1_000_000_000)}`,
          firstName: 'مشتری',
          lastName: 'آزمون',
        },
        select: { id: true },
      });
      const credentials = await sessionCrypto.issue(created.id, new Date());
      await prisma.customerAuthSession.create({
        data: {
          id: credentials.sessionId,
          customerId: created.id,
          csrfTokenHash: credentials.csrfTokenHash,
          expiresAt: credentials.sessionExpiresAt,
        },
      });
      return {
        id: created.id,
        accessCookie: `${CUSTOMER_ACCESS_COOKIE_NAME}=${credentials.accessToken}`,
        csrfToken: credentials.csrfToken,
      };
    }

    // محصول کامل و قابل نمایش عمومی می‌سازد تا هر دو قرارداد Storefront و Admin سنجیده شوند.
    async function product(name = `Rating Product ${randomUUID()}`): Promise<ProductFixture> {
      const categoryName = `Rating Category ${randomUUID()}`;
      const category = await prisma.category.create({
        data: { name: categoryName, nameKey: categoryName.toLowerCase() },
        select: { id: true },
      });
      const created = await prisma.product.create({
        data: {
          name,
          description: 'محصول آزمون امتیاز',
          originalPriceRial: 100_000,
          categoryId: category.id,
          variants: {
            create: {
              sku: `RATING-${randomUUID().toUpperCase()}`,
              size: 'M',
              sizeKey: 'm',
              isActive: true,
              inventory: { create: { onHandQuantity: 5 } },
            },
          },
        },
        select: { id: true, variants: { select: { id: true } } },
      });
      await prisma.productImage.create({
        data: {
          productId: created.id,
          storageKey: `rating-tests/${created.id}.png`,
          mediaType: 'PNG',
          byteSize: 1,
          width: 1,
          height: 1,
          position: 0,
        },
      });
      await prisma.product.update({
        where: { id: created.id },
        data: { status: ProductStatus.ACTIVE },
      });
      const variant = created.variants[0];
      assert.ok(variant);
      return { id: created.id, variantId: variant.id };
    }

    // سابقه خرید واجد شرایط را فقط از وضعیت‌های نهایی و مقادیر پایدار سفارش می‌سازد.
    async function eligiblePurchase(customerId: string, variantId: string): Promise<void> {
      const fulfilledAt = new Date();
      await prisma.order.create({
        data: {
          customerId,
          status: OrderStatus.FULFILLED,
          items: {
            create: {
              variantId,
              status: OrderItemStatus.FULFILLED,
              fulfilledQuantity: 1,
              fulfilledAt,
              createdAt: fulfilledAt,
            },
          },
        },
      });
    }

    // درخواست تغییر امتیاز را به نشست، مبدأ و CSRF همان مشتری مقید می‌کند.
    function submitRating(
      credential: CustomerCredential,
      productId: string,
      score: unknown,
      csrfToken = credential.csrfToken,
    ): request.Test {
      return request(server(app))
        .put(`/api/v1/rating/${productId}`)
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', csrfToken)
        .send({ score });
    }

    // نشست Admin را از مسیر عمومی احراز هویت می‌سازد تا پاسخ محافظت‌شده واقعاً آزموده شود.
    async function createAdmin(): Promise<AdminCredential> {
      const role = await prisma.role.findUniqueOrThrow({ where: { code: 'SUPER_ADMIN' } });
      const password = '654321';
      const email = `rating-${randomUUID()}@example.invalid`;
      const created = await prisma.adminUser.create({
        data: {
          email,
          mobile: `+989${String(Number(BigInt(`0x${randomUUID().replaceAll('-', '').slice(0, 12)}`) % 1_000_000_000n)).padStart(9, '0')}`,
          username: `u_${randomUUID().replaceAll('-', '').slice(0, 18)}`,
          displayName: 'Rating Contract Admin',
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
      const cookies = (login.headers as Record<string, unknown>)['set-cookie'];
      assert.ok(Array.isArray(cookies));
      const access = (cookies as string[]).find((cookie) =>
        cookie.startsWith(`${ACCESS_COOKIE_NAME}=`),
      );
      assert.ok(access);
      return { id: created.id, accessCookie: access.slice(0, access.indexOf(';')) };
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
      sessionCrypto = moduleRef.get(CustomerSessionCrypto);
      loginSecurity = moduleRef.get(LoginSecurity);
      await cleanupDomain();
      admin = await createAdmin();
    });

    void beforeEach(cleanupDomain);

    void after(async () => {
      await cleanupDomain();
      await prisma.authSessionRefreshThrottle.deleteMany({
        where: { session: { adminUserId: admin.id } },
      });
      await prisma.refreshToken.deleteMany({ where: { session: { adminUserId: admin.id } } });
      await prisma.authSession.deleteMany({ where: { adminUserId: admin.id } });
      await prisma.adminUser.delete({ where: { id: admin.id } });
      loginSecurity.resetForTests();
      await app.close();
    });

    void test('enforces score, uniqueness, upsert, and cascade persistence rules', async () => {
      const firstCustomer = await customer();
      const firstProduct = await product();

      await assert.rejects(
        prisma.productRating.create({
          data: { customerId: firstCustomer.id, productId: firstProduct.id, score: 0 },
        }),
      );
      await prisma.productRating.create({
        data: { customerId: firstCustomer.id, productId: firstProduct.id, score: 3 },
      });
      await assert.rejects(
        prisma.productRating.create({
          data: { customerId: firstCustomer.id, productId: firstProduct.id, score: 4 },
        }),
      );
      await prisma.productRating.upsert({
        where: { customerId_productId: { customerId: firstCustomer.id, productId: firstProduct.id } },
        create: { customerId: firstCustomer.id, productId: firstProduct.id, score: 5 },
        update: { score: 5 },
      });
      assert.deepEqual(
        await prisma.productRating.findMany({ select: { score: true } }),
        [{ score: 5 }],
      );
      await assert.rejects(
        prisma.customer.update({
          where: { id: firstCustomer.id },
          data: { id: randomUUID() },
        }),
      );
      await assert.rejects(
        prisma.product.update({
          where: { id: firstProduct.id },
          data: { id: randomUUID() },
        }),
      );

      await prisma.customerAuthSession.deleteMany({ where: { customerId: firstCustomer.id } });
      await prisma.customer.delete({ where: { id: firstCustomer.id } });
      assert.equal(await prisma.productRating.count({ where: { productId: firstProduct.id } }), 0);

      const secondCustomer = await customer();
      const secondProduct = await product();
      await prisma.productRating.create({
        data: { customerId: secondCustomer.id, productId: secondProduct.id, score: 4 },
      });
      await prisma.product.update({
        where: { id: secondProduct.id },
        data: { status: ProductStatus.DRAFT },
      });
      await prisma.$transaction(async (transaction) => {
        await transaction.productImage.deleteMany({ where: { productId: secondProduct.id } });
        await transaction.inventory.deleteMany({
          where: { variant: { productId: secondProduct.id } },
        });
        await transaction.productVariant.deleteMany({ where: { productId: secondProduct.id } });
        await transaction.product.delete({ where: { id: secondProduct.id } });
      });
      assert.equal(await prisma.productRating.count({ where: { customerId: secondCustomer.id } }), 0);
    });

    void test('rejects unauthenticated, invalid CSRF, invalid score, missing product, and non-purchaser requests', async () => {
      const fixture = await product();
      const credential = await customer();

      const unauthenticated = await request(server(app))
        .put(`/api/v1/rating/${fixture.id}`)
        .send({ score: 5 });
      assert.equal(unauthenticated.status, 401);
      assert.equal(body<ErrorEnvelope>(unauthenticated).code, 'AUTHENTICATION_REQUIRED');

      const invalidCsrf = await submitRating(credential, fixture.id, 5, 'invalid');
      assert.equal(invalidCsrf.status, 403);
      assert.equal(body<ErrorEnvelope>(invalidCsrf).code, 'CSRF_VALIDATION_FAILED');

      const invalidScore = await submitRating(credential, fixture.id, 2.5);
      assert.equal(invalidScore.status, 400);
      assert.equal(body<ErrorEnvelope>(invalidScore).code, 'VALIDATION_FAILED');

      const missing = await submitRating(credential, randomUUID(), 5);
      assert.equal(missing.status, 404);
      assert.equal(body<ErrorEnvelope>(missing).code, 'PRODUCT_NOT_FOUND');

      const nonPurchaser = await submitRating(credential, fixture.id, 5);
      assert.equal(nonPurchaser.status, 403);
      assert.equal(body<ErrorEnvelope>(nonPurchaser).code, 'PRODUCT_NOT_PURCHASED');
    });

    void test('creates and updates one rating only for an eligible authenticated customer', async () => {
      const fixture = await product();
      const credential = await customer();
      await eligiblePurchase(credential.id, fixture.variantId);

      const created = await submitRating(credential, fixture.id, 3).expect(200);
      assert.deepEqual(body<{ singleResult: RatingMutation }>(created).singleResult, {
        productId: fixture.id,
        score: 3,
      });

      const updated = await submitRating(credential, fixture.id, 5).expect(200);
      assert.deepEqual(body<{ singleResult: RatingMutation }>(updated).singleResult, {
        productId: fixture.id,
        score: 5,
      });
      assert.equal(
        await prisma.productRating.count({
          where: { customerId: credential.id, productId: fixture.id },
        }),
        1,
      );
    });

    void test('returns zero and one-decimal aggregates in public and Admin product responses', async () => {
      const rated = await product('Rated Product');
      const unrated = await product('Unrated Product');
      for (const score of [4, 4, 5]) {
        const credential = await customer();
        await prisma.productRating.create({
          data: { customerId: credential.id, productId: rated.id, score },
        });
      }

      const publicResponse = await request(server(app))
        .get('/api/v1/catalog/products?page=1&pageSize=10')
        .expect(200);
      const publicItems = body<PageEnvelope<ProductSummary>>(publicResponse).result;
      assert.deepEqual(publicItems.find(({ id }) => id === rated.id)?.rate, {
        rateScore: 4.3,
        rateCount: 3,
      });
      assert.deepEqual(publicItems.find(({ id }) => id === unrated.id)?.rate, {
        rateScore: 0,
        rateCount: 0,
      });

      const publicDetail = await request(server(app))
        .get(`/api/v1/catalog/products/${rated.id}`)
        .expect(200);
      assert.deepEqual(body<{ singleResult: ProductSummary }>(publicDetail).singleResult.rate, {
        rateScore: 4.3,
        rateCount: 3,
      });

      const adminResponse = await request(server(app))
        .get('/api/v1/admin/catalog/products?page=1&pageSize=10')
        .set('Cookie', admin.accessCookie)
        .expect(200);
      const adminItems = body<PageEnvelope<ProductSummary>>(adminResponse).result;
      assert.deepEqual(adminItems.find(({ id }) => id === rated.id)?.rate, {
        rateScore: 4.3,
        rateCount: 3,
      });
      assert.deepEqual(adminItems.find(({ id }) => id === unrated.id)?.rate, {
        rateScore: 0,
        rateCount: 0,
      });
    });
  },
);
