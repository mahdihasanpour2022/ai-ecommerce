import assert from 'node:assert/strict';
import { randomInt, randomUUID } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';

import type { INestApplication, LoggerService } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Response } from 'supertest';
import type { App } from 'supertest/types';

import { AppModule } from '../src/app.module.js';
import { configureApplication } from '../src/application.js';
import { CUSTOMER_ACCESS_COOKIE_NAME } from '../src/customer-authentication/customer-authentication.constants.js';
import { CustomerSessionCrypto } from '../src/customer-authentication/customer-session.crypto.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { OrderItemStatus, OrderStatus, ProductStatus } from '../src/generated/prisma/enums.js';
import { ReviewRepository } from '../src/review/review.repository.js';
import { createTestEnvironment } from './test-environment.js';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const allowedOrigin = 'http://localhost:3001';

interface CustomerCredential {
  readonly id: string;
  readonly accessCookie: string;
  readonly csrfToken: string;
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

interface ReviewMutation {
  readonly id: string;
  readonly isPublished: true;
}

interface PublicReview {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly text: string;
  readonly createdAt: string;
  readonly rating: number | null;
}

interface ReviewPage {
  readonly code: 'PRODUCT_REVIEWS_FETCHED';
  readonly count: number;
  readonly result: readonly PublicReview[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
}

function server(app: INestApplication): App {
  return app.getHttpServer() as App;
}

function body<T>(response: Response): T {
  return response.body as T;
}

void describe(
  'Product review PostgreSQL and HTTP acceptance contracts',
  { skip: testDatabaseUrl === undefined, concurrency: 1 },
  () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let sessionCrypto: CustomerSessionCrypto;
    let reviewRepository: ReviewRepository;
    const capturedLogs: unknown[] = [];

    // مقادیر لاگ را با نوع امن جمع می‌کند تا داده‌های حساس در همهٔ سطوح قابل بررسی باشند.
    function captureLog(message: unknown, ...optionalParams: unknown[]): void {
      capturedLogs.push(message, ...optionalParams);
    }

    const captureLogger: LoggerService = {
      log: captureLog,
      error: captureLog,
      warn: captureLog,
      debug: captureLog,
      verbose: captureLog,
      fatal: captureLog,
    };

    // داده‌های هر سناریو را با رعایت ترتیب وابستگی پاک می‌کند تا قیود واقعی پایگاه‌داده مستقل بمانند.
    async function cleanupDomain(): Promise<void> {
      await prisma.customerAuthSessionRefreshThrottle.deleteMany();
      await prisma.customerRefreshToken.deleteMany();
      await prisma.customerAuthSession.deleteMany();
      await prisma.productReview.deleteMany();
      await prisma.productRating.deleteMany();
      await prisma.orderItem.deleteMany();
      await prisma.order.deleteMany();
      await prisma.customer.deleteMany();
      await prisma.$transaction(async (transaction) => {
        await transaction.inventory.deleteMany();
        await transaction.productVariant.deleteMany();
        await transaction.product.deleteMany();
        await transaction.category.deleteMany();
      });
      capturedLogs.length = 0;
    }

    // نشست واقعی مشتری را بدون وابستگی آزمون دیدگاه به جریان OTP ایجاد می‌کند.
    async function customer(
      names: { readonly firstName: string; readonly lastName: string } = {
        firstName: 'مشتری',
        lastName: 'آزمون',
      },
    ): Promise<CustomerCredential> {
      const created = await prisma.customer.create({
        data: {
          mobile: `+989${randomInt(100_000_000, 1_000_000_000)}`,
          firstName: names.firstName,
          lastName: names.lastName,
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

    // حداقل محصول و تنوع لازم برای اثبات خرید و ثبت دیدگاه را می‌سازد.
    async function product(): Promise<ProductFixture> {
      const suffix = randomUUID();
      const category = await prisma.category.create({
        data: { name: `Review Category ${suffix}`, nameKey: `review-category-${suffix}` },
        select: { id: true },
      });
      const created = await prisma.product.create({
        data: {
          name: `Review Product ${suffix}`,
          description: 'محصول آزمون دیدگاه',
          originalPriceRial: 100_000,
          categoryId: category.id,
          status: ProductStatus.ACTIVE,
          variants: {
            create: {
              sku: `REVIEW-${suffix.toUpperCase()}`,
              size: 'M',
              sizeKey: 'm',
              isActive: true,
              inventory: { create: { onHandQuantity: 1 } },
            },
          },
        },
        select: { id: true, variants: { select: { id: true } } },
      });
      const variant = created.variants[0];
      assert.ok(variant);
      return { id: created.id, variantId: variant.id };
    }

    // سابقه خرید واجد شرایط را فقط از واقعیت‌های نهایی سفارش ایجاد می‌کند و شناسه آن را برای کنترل افشا برمی‌گرداند.
    async function eligiblePurchase(customerId: string, variantId: string): Promise<string> {
      const fulfilledAt = new Date();
      const order = await prisma.order.create({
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
        select: { id: true },
      });
      return order.id;
    }

    // درخواست ثبت دیدگاه را به نشست، مبدأ و CSRF همان مشتری مقید می‌کند.
    function submitReview(
      credential: CustomerCredential,
      productId: string,
      text: unknown,
      csrfToken = credential.csrfToken,
    ): request.Test {
      return request(server(app))
        .post(`/api/v1/review/${productId}`)
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', csrfToken)
        .send({ text });
    }

    function listReviews(productId: string, query = ''): request.Test {
      return request(server(app)).get(`/api/v1/review/${productId}${query}`);
    }

    void before(async () => {
      assert.ok(testDatabaseUrl);
      const environment = createTestEnvironment('test', { DATABASE_URL: testDatabaseUrl });
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule.forRoot(environment)],
      }).compile();
      app = moduleRef.createNestApplication({ logger: captureLogger });
      configureApplication(app, environment);
      await app.init();
      prisma = moduleRef.get(PrismaService);
      sessionCrypto = moduleRef.get(CustomerSessionCrypto);
      reviewRepository = moduleRef.get(ReviewRepository);
      await cleanupDomain();
    });

    void beforeEach(cleanupDomain);

    void after(async () => {
      await cleanupDomain();
      await app.close();
    });

    // قیود ذخیره‌سازی را جدا از رفتار لایه HTTP و با همان اتصال آزمون می‌سنجد.
    void describe('PostgreSQL persistence contracts', () => {
      void test('enforces text length, uniqueness, and referential actions', async () => {
        const firstCustomer = await customer();
        const firstProduct = await product();

        await assert.rejects(
          prisma.productReview.create({
            data: { customerId: firstCustomer.id, productId: firstProduct.id, text: '' },
          }),
        );
        await assert.rejects(
          prisma.productReview.create({
            data: {
              customerId: firstCustomer.id,
              productId: firstProduct.id,
              text: 'ا'.repeat(201),
            },
          }),
        );
        await prisma.productReview.create({
          data: { customerId: firstCustomer.id, productId: firstProduct.id, text: 'ا'.repeat(200) },
        });
        await assert.rejects(
          prisma.productReview.create({
            data: { customerId: firstCustomer.id, productId: firstProduct.id, text: 'دیدگاه دوم' },
          }),
        );
        await assert.rejects(
          prisma.customer.update({ where: { id: firstCustomer.id }, data: { id: randomUUID() } }),
        );
        await assert.rejects(
          prisma.product.update({ where: { id: firstProduct.id }, data: { id: randomUUID() } }),
        );

        await prisma.customerAuthSession.deleteMany({ where: { customerId: firstCustomer.id } });
        await prisma.customer.delete({ where: { id: firstCustomer.id } });
        assert.equal(
          await prisma.productReview.count({ where: { productId: firstProduct.id } }),
          0,
        );

        const secondCustomer = await customer();
        const secondProduct = await product();
        await prisma.productReview.create({
          data: {
            customerId: secondCustomer.id,
            productId: secondProduct.id,
            text: 'دیدگاه معتبر',
          },
        });
        await prisma.$transaction(async (transaction) => {
          await transaction.inventory.deleteMany({
            where: { variant: { productId: secondProduct.id } },
          });
          await transaction.productVariant.deleteMany({ where: { productId: secondProduct.id } });
          await transaction.product.delete({ where: { id: secondProduct.id } });
        });
        assert.equal(
          await prisma.productReview.count({ where: { customerId: secondCustomer.id } }),
          0,
        );
      });
    });

    // قراردادهای ورودی، مجوز، نتیجه و عدم افشای HTTP را با یک bootstrap مشترک گروه‌بندی می‌کند.
    void describe('HTTP and security contracts', () => {
      void test('returns a public deterministic page with reviewer names, dates, and optional ratings', async () => {
        const fixture = await product();
        const firstCustomer = await customer({ firstName: 'علی', lastName: 'احمدی' });
        const secondCustomer = await customer({ firstName: 'سارا', lastName: 'محمدی' });
        const thirdCustomer = await customer({ firstName: 'رضا', lastName: 'کریمی' });
        const timestamps = [
          new Date('2026-12-01T10:00:00.000Z'),
          new Date('2026-12-02T10:00:00.000Z'),
          new Date('2026-12-03T10:00:00.000Z'),
        ] as const;

        await prisma.productReview.createMany({
          data: [
            {
              customerId: firstCustomer.id,
              productId: fixture.id,
              text: 'دیدگاه اول',
              createdAt: timestamps[0],
            },
            {
              customerId: secondCustomer.id,
              productId: fixture.id,
              text: 'دیدگاه دوم',
              createdAt: timestamps[1],
            },
            {
              customerId: thirdCustomer.id,
              productId: fixture.id,
              text: 'دیدگاه سوم',
              createdAt: timestamps[2],
            },
          ],
        });
        await prisma.productRating.create({
          data: { customerId: thirdCustomer.id, productId: fixture.id, score: 4 },
        });

        const firstPageResponse = await listReviews(fixture.id, '?page=1&pageSize=2').expect(200);
        const firstPage = body<ReviewPage>(firstPageResponse);
        assert.match(firstPageResponse.headers['cache-control'] ?? '', /no-store/u);
        assert.equal(firstPage.code, 'PRODUCT_REVIEWS_FETCHED');
        assert.equal(firstPage.count, 3);
        assert.deepEqual(
          {
            page: firstPage.page,
            pageSize: firstPage.pageSize,
            totalItems: firstPage.totalItems,
            totalPages: firstPage.totalPages,
          },
          { page: 1, pageSize: 2, totalItems: 3, totalPages: 2 },
        );
        assert.deepEqual(
          firstPage.result.map(({ firstName, text, rating }) => ({ firstName, text, rating })),
          [
            { firstName: 'رضا', text: 'دیدگاه سوم', rating: 4 },
            { firstName: 'سارا', text: 'دیدگاه دوم', rating: null },
          ],
        );
        assert.equal(firstPage.result[0]?.createdAt, timestamps[2].toISOString());

        const serialized = JSON.stringify(firstPageResponse.body);
        for (const privateValue of [firstCustomer.id, secondCustomer.id, thirdCustomer.id]) {
          assert.equal(serialized.includes(privateValue), false);
        }

        const secondPage = body<ReviewPage>(
          await listReviews(fixture.id, '?page=2&pageSize=2').expect(200),
        );
        assert.deepEqual(secondPage.result.map(({ firstName }) => firstName), ['علی']);

        const detail = body<{
          readonly singleResult: {
            readonly reviews: {
              readonly items: readonly PublicReview[];
              readonly page: number;
              readonly pageSize: number;
              readonly totalItems: number;
              readonly totalPages: number;
            };
          };
        }>(await request(server(app)).get(`/api/v1/catalog/products/${fixture.id}`).expect(200))
          .singleResult.reviews;
        assert.deepEqual(
          {
            page: detail.page,
            pageSize: detail.pageSize,
            totalItems: detail.totalItems,
            totalPages: detail.totalPages,
          },
          { page: 1, pageSize: 5, totalItems: 3, totalPages: 1 },
        );
        assert.deepEqual(detail.items.map(({ firstName }) => firstName), ['رضا', 'سارا', 'علی']);

        const openApi = body<{
          readonly components: {
            readonly schemas: Record<
              string,
              { readonly properties?: Readonly<Record<string, unknown>> }
            >;
          };
        }>(await request(server(app)).get('/api/docs-json').expect(200));
        assert.ok(openApi.components.schemas.PublicProductDetailDto?.properties?.reviews);
      });

      void test('rejects invalid public list queries and returns not found for a missing product', async () => {
        const fixture = await product();
        for (const query of ['?page=0', '?pageSize=51', '?unsupported=true']) {
          const invalid = await listReviews(fixture.id, query);
          assert.equal(invalid.status, 400);
          assert.equal(body<ErrorEnvelope>(invalid).code, 'VALIDATION_FAILED');
        }

        const invalidId = await listReviews('not-a-uuid');
        assert.equal(invalidId.status, 400);
        assert.equal(body<ErrorEnvelope>(invalidId).code, 'VALIDATION_FAILED');

        const missing = await listReviews(randomUUID());
        assert.equal(missing.status, 404);
        assert.equal(body<ErrorEnvelope>(missing).code, 'PRODUCT_NOT_FOUND');
      });

      void test('rejects unauthenticated, invalid CSRF, invalid input, missing product, and non-purchaser requests', async () => {
        const fixture = await product();
        const credential = await customer();

        const unauthenticated = await request(server(app))
          .post(`/api/v1/review/${fixture.id}`)
          .send({ text: 'دیدگاه معتبر' });
        assert.equal(unauthenticated.status, 401);
        assert.equal(body<ErrorEnvelope>(unauthenticated).code, 'AUTHENTICATION_REQUIRED');

        const invalidCsrf = await submitReview(credential, fixture.id, 'دیدگاه معتبر', 'invalid');
        assert.equal(invalidCsrf.status, 403);
        assert.equal(body<ErrorEnvelope>(invalidCsrf).code, 'CSRF_VALIDATION_FAILED');

        for (const [productId, text] of [
          ['not-a-uuid', 'دیدگاه معتبر'],
          [fixture.id, '   '],
          [fixture.id, 'ا'.repeat(201)],
          [fixture.id, '<img src=x>'],
        ] as const) {
          const invalid = await submitReview(credential, productId, text);
          assert.equal(invalid.status, 400);
          assert.equal(body<ErrorEnvelope>(invalid).code, 'VALIDATION_FAILED');
        }

        const missing = await submitReview(credential, randomUUID(), 'دیدگاه معتبر');
        assert.equal(missing.status, 404);
        assert.equal(body<ErrorEnvelope>(missing).code, 'PRODUCT_NOT_FOUND');

        const nonPurchaser = await submitReview(credential, fixture.id, 'دیدگاه معتبر');
        assert.equal(nonPurchaser.status, 403);
        assert.equal(body<ErrorEnvelope>(nonPurchaser).code, 'PRODUCT_NOT_PURCHASED');
      });

      void test('creates one published review for an eligible customer and returns a safe conflict', async () => {
        const fixture = await product();
        const credential = await customer();
        const orderId = await eligiblePurchase(credential.id, fixture.variantId);

        const created = await submitReview(credential, fixture.id, '  دیدگاه معتبر مشتری  ').expect(
          201,
        );
        const mutation = body<{ singleResult: ReviewMutation }>(created).singleResult;
        assert.equal(mutation.isPublished, true);
        assert.match(mutation.id, /^[0-9a-f-]{36}$/u);
        assert.deepEqual(
          await prisma.productReview.findUnique({
            where: { customerId_productId: { customerId: credential.id, productId: fixture.id } },
            select: { id: true, text: true },
          }),
          { id: mutation.id, text: 'دیدگاه معتبر مشتری' },
        );

        const serializedSuccess = JSON.stringify(created.body);
        for (const secret of [
          credential.id,
          credential.accessCookie,
          credential.csrfToken,
          orderId,
        ]) {
          assert.equal(serializedSuccess.includes(secret), false);
        }

        const conflict = await submitReview(credential, fixture.id, 'دیدگاه دوم');
        assert.equal(conflict.status, 409);
        assert.equal(body<ErrorEnvelope>(conflict).code, 'REVIEW_ALREADY_EXISTS');
        assert.equal(
          JSON.stringify(conflict.body).includes('product_reviews_customer_id_product_id_key'),
          false,
        );
        assert.equal(
          await prisma.productReview.count({
            where: { customerId: credential.id, productId: fixture.id },
          }),
          1,
        );
      });

      void test('keeps unexpected persistence details out of the response and application logs', async () => {
        const fixture = await product();
        const credential = await customer();
        const orderId = await eligiblePurchase(credential.id, fixture.variantId);
        const rawFailure = `raw-order-${orderId}-credential-${credential.csrfToken}`;
        const originalCreate = reviewRepository.create.bind(reviewRepository);
        reviewRepository.create = () => Promise.reject(new Error(rawFailure));
        capturedLogs.length = 0;

        try {
          const failed = await submitReview(credential, fixture.id, 'دیدگاه معتبر');
          assert.equal(failed.status, 500);
          assert.equal(body<ErrorEnvelope>(failed).code, 'INTERNAL_SERVER_ERROR');
          assert.equal(JSON.stringify(failed.body).includes(rawFailure), false);
          const serializedLogs = capturedLogs.map(String).join('\n');
          for (const secret of [
            rawFailure,
            credential.id,
            credential.accessCookie,
            credential.csrfToken,
            orderId,
          ]) {
            assert.equal(serializedLogs.includes(secret), false);
          }
        } finally {
          reviewRepository.create = originalCreate;
        }
      });
    });
  },
);
