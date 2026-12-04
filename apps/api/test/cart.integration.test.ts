import assert from 'node:assert/strict';
import { randomInt, randomUUID } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';

import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Response } from 'supertest';
import type { App } from 'supertest/types';

import { AppModule } from '../src/app.module.js';
import { configureApplication } from '../src/application.js';
import { MAX_CART_ITEM_QUANTITY } from '../src/cart/cart.dto.js';
import {
  CUSTOMER_ACCESS_COOKIE_NAME,
  CUSTOMER_AUTHENTICATION_REQUIRED_MESSAGE,
  CUSTOMER_CSRF_VALIDATION_FAILED_MESSAGE,
} from '../src/customer-authentication/customer-authentication.constants.js';
import { CustomerSessionCrypto } from '../src/customer-authentication/customer-session.crypto.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestEnvironment } from './test-environment.js';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const allowedOrigin = 'http://localhost:3001';

interface ErrorEnvelope {
  readonly statusCode: number;
  readonly hasError: true;
  readonly code: string;
  readonly message: string;
  readonly details: readonly string[];
}

interface CartImage {
  readonly id: string;
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly mediaType: string;
}

interface CartItemResult {
  readonly cartItemId: string;
  readonly productId: string;
  readonly variantId: string;
  readonly name: string;
  readonly description: string | null;
  readonly mainImage: CartImage | null;
  readonly sku: string;
  readonly color: string | null;
  readonly size: string | null;
  readonly specifications: Readonly<Record<string, unknown>>;
  readonly quantity: number;
  readonly maxQuantity: number;
  readonly originalUnitPrice: number;
  readonly payableUnitPrice: number;
  readonly unitDiscount: number;
  readonly originalLineTotal: number;
  readonly payableLineTotal: number;
  readonly lineDiscount: number;
  readonly currency: 'IRR';
  readonly availabilityStatus: 'AVAILABLE' | 'OUT_OF_STOCK' | 'INACTIVE';
}

interface CartResult {
  readonly items: readonly CartItemResult[];
  readonly distinctItemsCount: number;
  readonly totalQuantity: number;
  readonly originalItemsTotal: number;
  readonly payableItemsTotal: number;
  readonly totalDiscount: number;
  readonly currency: 'IRR';
  readonly isCheckoutEligible: boolean;
  readonly updatedAt: string;
}

interface CartEnvelope {
  readonly statusCode: 200;
  readonly hasError: false;
  readonly code: string;
  readonly message: string;
  readonly count: 0;
  readonly result: null;
  readonly singleResult: CartResult;
  readonly details: null;
}

interface IndicatorEnvelope {
  readonly statusCode: 200;
  readonly hasError: false;
  readonly singleResult: { readonly totalQuantity: number };
}

interface CustomerCredential {
  readonly id: string;
  readonly accessCookie: string;
  readonly csrfToken: string;
}

interface CatalogFixture {
  readonly productId: string;
  readonly variantId: string;
  readonly imageId: string;
  readonly name: string;
  readonly description: string;
  readonly sku: string;
  readonly color: string;
  readonly size: string;
  readonly specifications: Readonly<Record<string, unknown>>;
  readonly originalUnitPrice: number;
  readonly discountPercent: number;
}

function server(app: INestApplication): App {
  return app.getHttpServer() as App;
}

function responseBody<T>(response: { readonly body: unknown }): T {
  return response.body as T;
}

// خطاهای مرزی سبد را با envelope عمومی و جزئیات امن تثبیت می‌کند.
function assertError(
  response: Response,
  expected: {
    readonly statusCode: number;
    readonly code: string;
    readonly message?: string;
    readonly details?: readonly string[];
  },
): void {
  const body = responseBody<ErrorEnvelope>(response);
  assert.equal(body.statusCode, expected.statusCode);
  assert.equal(body.hasError, true);
  assert.equal(body.code, expected.code);
  if (expected.message !== undefined) assert.equal(body.message, expected.message);
  assert.ok(body.message.length > 0);
  assert.deepEqual(body.details, expected.details ?? []);
}

void describe(
  'Cart PostgreSQL and HTTP acceptance contracts',
  { skip: testDatabaseUrl === undefined, concurrency: 1 },
  () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let sessionCrypto: CustomerSessionCrypto;

    // داده‌های هر سناریو را با رعایت ترتیب روابط محدودکننده فقط از مرزهای مستقیم سبد پاک می‌کند.
    async function cleanup(): Promise<void> {
      await prisma.customerAuthSessionRefreshThrottle.deleteMany();
      await prisma.customerRefreshToken.deleteMany();
      await prisma.customerAuthSession.deleteMany();
      await prisma.cartItem.deleteMany();
      await prisma.cart.deleteMany();
      await prisma.customer.deleteMany();
      await prisma.$transaction(async (transaction) => {
        await transaction.productImage.deleteMany();
        await transaction.inventory.deleteMany();
        await transaction.productVariant.deleteMany();
        await transaction.product.deleteMany();
        await transaction.category.deleteMany();
      });
    }

    // نشست واقعی Customer را بدون وابسته‌کردن تست سبد به جریان OTP ایجاد می‌کند.
    async function customer(): Promise<CustomerCredential> {
      const suffix = randomInt(100_000_000, 1_000_000_000);
      const created = await prisma.customer.create({
        data: {
          mobile: `+989${suffix}`,
          firstName: 'علی',
          lastName: 'احمدی',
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

    // یک Product کامل با Variant، موجودی و تصویر می‌سازد تا projection سبد از داده واقعی کاتالوگ سنجیده شود.
    async function catalogFixture(
      overrides: {
        readonly inventory?: number;
        readonly originalUnitPrice?: number;
        readonly discountPercent?: number;
      } = {},
    ): Promise<CatalogFixture> {
      const token = randomUUID();
      const name = `Cart Product ${token}`;
      const description = 'توضیح محصول سبد خرید';
      const sku = `CART-${token.toUpperCase()}`;
      const color = 'مشکی';
      const size = 'M';
      const specifications = { material: 'linen', season: 'summer' } as const;
      const originalUnitPrice = overrides.originalUnitPrice ?? 10_000;
      const discountPercent = overrides.discountPercent ?? 25;
      const categoryName = `Cart Category ${token}`;
      const category = await prisma.category.create({
        data: { name: categoryName, nameKey: categoryName.toLowerCase() },
        select: { id: true },
      });
      const product = await prisma.product.create({
        data: {
          name,
          description,
          originalPriceRial: originalUnitPrice,
          discountPercent,
          specifications,
          categoryId: category.id,
          variants: {
            create: {
              sku,
              size,
              sizeKey: size.toLowerCase(),
              color,
              colorKey: color,
              isActive: true,
              inventory: { create: { onHandQuantity: overrides.inventory ?? 200 } },
            },
          },
        },
        select: { id: true, variants: { select: { id: true } } },
      });
      const variantId = product.variants[0]?.id;
      assert.ok(variantId);
      const image = await prisma.productImage.create({
        data: {
          productId: product.id,
          variantId,
          storageKey: `cart-tests/${token}.png`,
          mediaType: 'PNG',
          byteSize: 1,
          width: 640,
          height: 800,
          position: 0,
        },
        select: { id: true },
      });
      await prisma.product.update({
        where: { id: product.id },
        data: { status: 'ACTIVE' },
      });
      return {
        productId: product.id,
        variantId,
        imageId: image.id,
        name,
        description,
        sku,
        color,
        size,
        specifications,
        originalUnitPrice,
        discountPercent,
      };
    }

    // mutationهای سبد را به نشست، مبدأ مجاز و CSRF همان نشست مقید می‌کند.
    function addItem(
      credential: CustomerCredential,
      body: object,
      csrfToken = credential.csrfToken,
    ) {
      return request(server(app))
        .post('/api/v1/cart/items')
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', csrfToken)
        .send(body);
    }

    function updateItem(
      credential: CustomerCredential,
      itemId: string,
      body: object,
      csrfToken = credential.csrfToken,
    ) {
      return request(server(app))
        .patch(`/api/v1/cart/items/${itemId}`)
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', csrfToken)
        .send(body);
    }

    function removeItem(
      credential: CustomerCredential,
      itemId: string,
      csrfToken = credential.csrfToken,
    ) {
      return request(server(app))
        .delete(`/api/v1/cart/items/${itemId}`)
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', csrfToken);
    }

    function clearCart(
      credential: CustomerCredential,
      csrfToken = credential.csrfToken,
    ) {
      return request(server(app))
        .delete('/api/v1/cart/items')
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', csrfToken);
    }

    function getCart(credential: CustomerCredential) {
      return request(server(app))
        .get('/api/v1/cart')
        .set('Cookie', credential.accessCookie);
    }

    function getIndicator(credential: CustomerCredential) {
      return request(server(app))
        .get('/api/v1/cart/indicator')
        .set('Cookie', credential.accessCookie);
    }

    // پاسخ mutation را با GET، indicator و ردیف‌های پایدار همان مشتری هم‌زمان تطبیق می‌دهد.
    async function assertMutationAgreement(
      credential: CustomerCredential,
      mutationResponse: Response,
    ): Promise<CartResult> {
      const mutationResult = responseBody<CartEnvelope>(mutationResponse).singleResult;
      const [cartResponse, indicatorResponse, persisted] = await Promise.all([
        getCart(credential).expect(200),
        getIndicator(credential).expect(200),
        prisma.cartItem.findMany({
          where: { cart: { is: { customerId: credential.id } } },
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
          select: { id: true, variantId: true, quantity: true },
        }),
      ]);
      const readResult = responseBody<CartEnvelope>(cartResponse).singleResult;
      assert.deepEqual(readResult, mutationResult);
      assert.equal(
        responseBody<IndicatorEnvelope>(indicatorResponse).singleResult.totalQuantity,
        mutationResult.totalQuantity,
      );
      assert.deepEqual(
        mutationResult.items.map(({ cartItemId, variantId, quantity }) => ({
          id: cartItemId,
          variantId,
          quantity,
        })),
        persisted,
      );
      return mutationResult;
    }

    void before(async () => {
      const environment = createTestEnvironment('test', { DATABASE_URL: testDatabaseUrl });
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule.forRoot(environment)],
      }).compile();
      app = moduleRef.createNestApplication({ logger: false });
      configureApplication(app, environment);
      await app.init();
      prisma = moduleRef.get(PrismaService);
      sessionCrypto = moduleRef.get(CustomerSessionCrypto);
      await cleanup();
    });

    void beforeEach(cleanup);

    void after(async () => {
      await cleanup();
      await app.close();
    });

    void test('requires Customer authentication and CSRF on every Cart operation', async () => {
      const itemId = randomUUID();
      const variantId = randomUUID();
      for (const response of [
        await request(server(app)).get('/api/v1/cart'),
        await request(server(app)).get('/api/v1/cart/indicator'),
        await request(server(app)).post('/api/v1/cart/items').send({ variantId, quantity: 1 }),
        await request(server(app)).patch(`/api/v1/cart/items/${itemId}`).send({ quantity: 1 }),
        await request(server(app)).delete(`/api/v1/cart/items/${itemId}`),
        await request(server(app)).delete('/api/v1/cart/items'),
      ]) {
        assert.equal(response.status, 401);
        assertError(response, {
          statusCode: 401,
          code: 'AUTHENTICATION_REQUIRED',
          message: CUSTOMER_AUTHENTICATION_REQUIRED_MESSAGE,
        });
      }

      const credential = await customer();
      for (const response of [
        await addItem(credential, { variantId, quantity: 1 }, 'invalid'),
        await updateItem(credential, itemId, { quantity: 1 }, 'invalid'),
        await removeItem(credential, itemId, 'invalid'),
        await clearCart(credential, 'invalid'),
      ]) {
        assert.equal(response.status, 403);
        assertError(response, {
          statusCode: 403,
          code: 'CSRF_VALIDATION_FAILED',
          message: CUSTOMER_CSRF_VALIDATION_FAILED_MESSAGE,
        });
      }
    });

    void test('keeps empty, add, update, remove and clear responses consistent with reads', async () => {
      const credential = await customer();
      const empty = responseBody<CartEnvelope>(await getCart(credential).expect(200)).singleResult;
      assert.deepEqual(empty, {
        items: [],
        distinctItemsCount: 0,
        totalQuantity: 0,
        originalItemsTotal: 0,
        payableItemsTotal: 0,
        totalDiscount: 0,
        currency: 'IRR',
        isCheckoutEligible: false,
        updatedAt: '1970-01-01T00:00:00.000Z',
      });
      assert.equal(
        responseBody<IndicatorEnvelope>(await getIndicator(credential).expect(200)).singleResult
          .totalQuantity,
        0,
      );

      const first = await catalogFixture();
      let result = await assertMutationAgreement(
        credential,
        await addItem(credential, { variantId: first.variantId, quantity: 2 }).expect(200),
      );
      assert.equal(result.totalQuantity, 2);

      result = await assertMutationAgreement(
        credential,
        await addItem(credential, { variantId: first.variantId, quantity: 3 }).expect(200),
      );
      assert.equal(result.items.length, 1);
      const firstLine = result.items[0];
      assert.ok(firstLine);
      assert.deepEqual(firstLine, {
        cartItemId: firstLine.cartItemId,
        productId: first.productId,
        variantId: first.variantId,
        name: first.name,
        description: first.description,
        mainImage: {
          id: first.imageId,
          url: `/api/v1/catalog/product-images/${first.imageId}/content`,
          width: 640,
          height: 800,
          mediaType: 'PNG',
        },
        sku: first.sku,
        color: first.color,
        size: first.size,
        specifications: first.specifications,
        quantity: 5,
        maxQuantity: MAX_CART_ITEM_QUANTITY,
        originalUnitPrice: 10_000,
        payableUnitPrice: 7_500,
        unitDiscount: 25,
        originalLineTotal: 50_000,
        payableLineTotal: 37_500,
        lineDiscount: 25,
        currency: 'IRR',
        availabilityStatus: 'AVAILABLE',
      });
      assert.deepEqual(
        {
          distinctItemsCount: result.distinctItemsCount,
          totalQuantity: result.totalQuantity,
          originalItemsTotal: result.originalItemsTotal,
          payableItemsTotal: result.payableItemsTotal,
          totalDiscount: result.totalDiscount,
          currency: result.currency,
          isCheckoutEligible: result.isCheckoutEligible,
        },
        {
          distinctItemsCount: 1,
          totalQuantity: 5,
          originalItemsTotal: 50_000,
          payableItemsTotal: 37_500,
          totalDiscount: 12_500,
          currency: 'IRR',
          isCheckoutEligible: true,
        },
      );

      result = await assertMutationAgreement(
        credential,
        await updateItem(credential, firstLine.cartItemId, { quantity: 4 }).expect(200),
      );
      assert.equal(result.totalQuantity, 4);
      assert.equal(result.items[0]?.quantity, 4);

      const second = await catalogFixture({ originalUnitPrice: 8_000, discountPercent: 0 });
      result = await assertMutationAgreement(
        credential,
        await addItem(credential, { variantId: second.variantId, quantity: 1 }).expect(200),
      );
      assert.equal(result.distinctItemsCount, 2);
      assert.equal(result.totalQuantity, 5);

      result = await assertMutationAgreement(
        credential,
        await removeItem(credential, firstLine.cartItemId).expect(200),
      );
      assert.deepEqual(result.items.map(({ variantId }) => variantId), [second.variantId]);
      assert.equal(result.totalQuantity, 1);

      result = await assertMutationAgreement(credential, await clearCart(credential).expect(200));
      assert.equal(result.totalQuantity, 0);
      assert.deepEqual(result.items, []);
      result = await assertMutationAgreement(credential, await clearCart(credential).expect(200));
      assert.equal(result.totalQuantity, 0);
      assert.deepEqual(result.items, []);
    });

    void test('reports stale availability and rejects inventory and quantity violations', async () => {
      const credential = await customer();
      const fixture = await catalogFixture({ inventory: 5 });
      let result = await assertMutationAgreement(
        credential,
        await addItem(credential, { variantId: fixture.variantId, quantity: 5 }).expect(200),
      );
      const itemId = result.items[0]?.cartItemId;
      assert.ok(itemId);
      assert.equal(result.items[0]?.maxQuantity, 5);

      const insufficientUpdate = await updateItem(credential, itemId, { quantity: 6 }).expect(409);
      assertError(insufficientUpdate, {
        statusCode: 409,
        code: 'CART_INSUFFICIENT_INVENTORY',
      });
      const insufficientAdd = await addItem(
        credential,
        { variantId: fixture.variantId, quantity: 1 },
      ).expect(409);
      assertError(insufficientAdd, {
        statusCode: 409,
        code: 'CART_INSUFFICIENT_INVENTORY',
      });

      await prisma.inventory.update({
        where: { variantId: fixture.variantId },
        data: { onHandQuantity: 4, version: { increment: 1 } },
      });
      result = responseBody<CartEnvelope>(await getCart(credential).expect(200)).singleResult;
      assert.equal(result.items[0]?.availabilityStatus, 'OUT_OF_STOCK');
      assert.equal(result.items[0]?.maxQuantity, 4);
      assert.equal(result.isCheckoutEligible, false);

      await prisma.product.update({
        where: { id: fixture.productId },
        data: { status: 'ARCHIVED' },
      });
      result = responseBody<CartEnvelope>(await getCart(credential).expect(200)).singleResult;
      assert.equal(result.items[0]?.availabilityStatus, 'INACTIVE');
      assert.equal(result.items[0]?.maxQuantity, 0);
      assert.equal(result.isCheckoutEligible, false);

      const maximumFixture = await catalogFixture({ inventory: MAX_CART_ITEM_QUANTITY + 1 });
      await addItem(credential, {
        variantId: maximumFixture.variantId,
        quantity: MAX_CART_ITEM_QUANTITY,
      }).expect(200);
      const aboveMaximum = await addItem(credential, {
        variantId: maximumFixture.variantId,
        quantity: 1,
      }).expect(400);
      assertError(aboveMaximum, {
        statusCode: 400,
        code: 'CART_QUANTITY_INVALID',
        details: ['quantity'],
      });
    });

    void test('rejects malformed identifiers and exact-body violations before persistence', async () => {
      const credential = await customer();
      const fixture = await catalogFixture();
      for (const response of [
        await addItem(credential, { variantId: 'not-a-uuid', quantity: 1 }),
        await addItem(credential, { variantId: fixture.variantId, quantity: 1, price: 1 }),
        await addItem(credential, { variantId: fixture.variantId, quantity: 0 }),
        await addItem(credential, {
          variantId: fixture.variantId,
          quantity: MAX_CART_ITEM_QUANTITY + 1,
        }),
        await updateItem(credential, 'not-a-uuid', { quantity: 1 }),
        await updateItem(credential, randomUUID(), { quantity: 1, variantId: fixture.variantId }),
        await removeItem(credential, 'not-a-uuid'),
      ]) {
        assert.equal(response.status, 400);
        assert.ok(['VALIDATION_FAILED', 'CART_QUANTITY_INVALID'].includes(
          responseBody<ErrorEnvelope>(response).code,
        ));
      }
      assert.equal(await prisma.cart.count({ where: { customerId: credential.id } }), 0);
    });

    void test('isolates ownership and hides another Customer Cart item existence', async () => {
      const owner = await customer();
      const other = await customer();
      const fixture = await catalogFixture();
      const ownerResult = await assertMutationAgreement(
        owner,
        await addItem(owner, { variantId: fixture.variantId, quantity: 2 }).expect(200),
      );
      const itemId = ownerResult.items[0]?.cartItemId;
      assert.ok(itemId);

      for (const response of [
        await updateItem(other, itemId, { quantity: 1 }),
        await removeItem(other, itemId),
      ]) {
        assert.equal(response.status, 404);
        assertError(response, { statusCode: 404, code: 'CART_ITEM_NOT_FOUND' });
      }
      const unchanged = responseBody<CartEnvelope>(await getCart(owner).expect(200)).singleResult;
      assert.equal(unchanged.totalQuantity, 2);
      assert.equal(unchanged.items[0]?.cartItemId, itemId);
      assert.equal(
        responseBody<CartEnvelope>(await getCart(other).expect(200)).singleResult.totalQuantity,
        0,
      );
    });

    void test('serializes concurrent duplicate adds into one Variant line', async () => {
      const credential = await customer();
      const fixture = await catalogFixture({ inventory: 10 });
      const responses = await Promise.all([
        addItem(credential, { variantId: fixture.variantId, quantity: 1 }),
        addItem(credential, { variantId: fixture.variantId, quantity: 1 }),
      ]);
      for (const response of responses) assert.equal(response.status, 200);

      const result = responseBody<CartEnvelope>(await getCart(credential).expect(200)).singleResult;
      assert.equal(result.distinctItemsCount, 1);
      assert.equal(result.totalQuantity, 2);
      assert.equal(result.items[0]?.quantity, 2);
      assert.equal(
        await prisma.cartItem.count({
          where: {
            variantId: fixture.variantId,
            cart: { is: { customerId: credential.id } },
          },
        }),
        1,
      );
    });
  },
);
