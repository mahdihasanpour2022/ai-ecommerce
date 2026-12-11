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
import { DELIVERY_SLOT_DRAFT_CAPACITY } from '../src/checkout-draft/checkout-draft.repository.js';
import { CUSTOMER_ACCESS_COOKIE_NAME } from '../src/customer-authentication/customer-authentication.constants.js';
import { CustomerSessionCrypto } from '../src/customer-authentication/customer-session.crypto.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestEnvironment } from './test-environment.js';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const allowedOrigin = 'http://localhost:3001';

interface Credential {
  readonly id: string;
  readonly accessCookie: string;
  readonly csrfToken: string;
}

interface CheckoutDraftResult {
  readonly id: string;
  readonly shippingAddressId: string;
  readonly deliveryDate: string;
  readonly deliverySlotId: string;
  readonly reviewedCartUpdatedAt: string;
  readonly distinctItemsCount: number;
  readonly totalQuantity: number;
  readonly originalItemsTotal: number;
  readonly payableItemsTotal: number;
  readonly totalDiscount: number;
  readonly currency: 'IRR';
  readonly expiresAt: string;
}

interface SuccessEnvelope {
  readonly statusCode: number;
  readonly hasError: false;
  readonly singleResult: CheckoutDraftResult;
}

interface ErrorEnvelope {
  readonly statusCode: number;
  readonly hasError: true;
  readonly code: string;
  readonly message: string;
  readonly details: readonly string[];
}

interface OpenApiOperation {
  readonly responses: Readonly<Record<string, unknown>>;
}

interface OpenApiDocument {
  readonly paths: Readonly<
    Record<string, { readonly get?: OpenApiOperation; readonly post?: OpenApiOperation }>
  >;
}

function server(app: INestApplication): App {
  return app.getHttpServer() as App;
}

function body<T>(response: { readonly body: unknown }): T {
  return response.body as T;
}

function assertError(response: Response, statusCode: number, code: string): void {
  const result = body<ErrorEnvelope>(response);
  assert.equal(result.statusCode, statusCode);
  assert.equal(result.hasError, true);
  assert.equal(result.code, code);
  assert.ok(result.message.length > 0);
}

// تاریخ مجاز را با همان مرز روز تهران و بدون وابستگی به ساعت اجرای تست تولید می‌کند.
function deliveryDate(offset = 2): string {
  const formatter = new Intl.DateTimeFormat('en-US-u-ca-gregory', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Tehran',
  });
  const parts = formatter.formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((candidate) => candidate.type === type)?.value ?? '';
  const date = new Date(
    Date.UTC(Number(part('year')), Number(part('month')) - 1, Number(part('day')) + offset),
  );
  return date.toISOString().slice(0, 10);
}

void describe(
  'Checkout Draft PostgreSQL and HTTP contracts',
  { skip: testDatabaseUrl === undefined, concurrency: 1 },
  () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let sessionCrypto: CustomerSessionCrypto;

    // داده‌های هر سناریو را با رعایت وابستگی Draft پیش از موجودیت‌های مالک پاک می‌کند.
    async function cleanup(): Promise<void> {
      await prisma.checkoutDraft.deleteMany();
      await prisma.customerAuthSessionRefreshThrottle.deleteMany();
      await prisma.customerRefreshToken.deleteMany();
      await prisma.customerAuthSession.deleteMany();
      await prisma.cartItem.deleteMany();
      await prisma.cart.deleteMany();
      await prisma.customerAddress.deleteMany();
      await prisma.city.deleteMany();
      await prisma.province.deleteMany();
      await prisma.customer.deleteMany();
      await prisma.$transaction(async (transaction) => {
        await transaction.productImage.deleteMany();
        await transaction.inventory.deleteMany();
        await transaction.productVariant.deleteMany();
        await transaction.product.deleteMany();
        await transaction.category.deleteMany();
      });
    }

    // نشست واقعی Customer را برای عبور از Guard و CSRF بدون دورزدن مرز HTTP می‌سازد.
    async function customer(): Promise<Credential> {
      const suffix = randomInt(100_000_000, 1_000_000_000);
      const created = await prisma.customer.create({
        data: { mobile: `+989${suffix}`, firstName: 'علی', lastName: 'احمدی' },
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

    // آدرس معتبر را با جغرافیای مستقل همان سناریو و برای مالک مشخص ثبت می‌کند.
    async function address(customerId: string): Promise<string> {
      const token = randomUUID();
      const province = await prisma.province.create({
        data: { id: randomUUID(), name: `Province ${token}` },
        select: { id: true },
      });
      const city = await prisma.city.create({
        data: { id: randomUUID(), provinceId: province.id, name: `City ${token}` },
        select: { id: true },
      });
      const result = await prisma.customerAddress.create({
        data: {
          customerId,
          cityId: city.id,
          isDefault: true,
          title: 'خانه',
          addressLine: 'خیابان نمونه',
          plaque: '12',
          postalCode: '1234567890',
        },
        select: { id: true },
      });
      return result.id;
    }

    // یک سبد کامل با قیمت، تخفیف و موجودی قابل‌کنترل برای سنجش محاسبه Backend می‌سازد.
    async function cart(
      customerId: string,
      inventory = 10,
    ): Promise<{
      readonly id: string;
      readonly updatedAt: Date;
      readonly variantId: string;
      readonly cartItemId: string;
    }> {
      const token = randomUUID();
      const category = await prisma.category.create({
        data: { name: `Draft Category ${token}`, nameKey: `draft-${token}` },
        select: { id: true },
      });
      const product = await prisma.product.create({
        data: {
          name: `Draft Product ${token}`,
          description: 'توضیح محصول Checkout Draft',
          originalPriceRial: 10_000,
          discountPercent: 25,
          categoryId: category.id,
          variants: {
            create: {
              sku: `DRAFT-${token.toUpperCase()}`,
              isActive: true,
              inventory: { create: { onHandQuantity: inventory } },
            },
          },
        },
        select: { id: true, variants: { select: { id: true } } },
      });
      const variantId = product.variants[0]?.id;
      assert.ok(variantId);
      await prisma.productImage.create({
        data: {
          productId: product.id,
          variantId,
          storageKey: `checkout-draft-tests/${token}.png`,
          mediaType: 'PNG',
          byteSize: 1,
          width: 640,
          height: 800,
          position: 0,
        },
      });
      await prisma.product.update({
        where: { id: product.id },
        data: { status: 'ACTIVE' },
      });
      const result = await prisma.cart.create({
        data: {
          customerId,
          items: { create: { variantId, quantity: 2 } },
        },
        select: { id: true, updatedAt: true, items: { select: { id: true } } },
      });
      const cartItemId = result.items[0]?.id;
      assert.ok(cartItemId);
      return { id: result.id, updatedAt: result.updatedAt, variantId, cartItemId };
    }

    function createDraft(
      credential: Credential,
      payload: Readonly<Record<string, unknown>>,
    ) {
      return request(server(app))
        .post('/api/v1/checkout/drafts')
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', credential.csrfToken)
        .send(payload);
    }

    function getDraft(credential: Credential, draftId: string) {
      return request(server(app))
        .get(`/api/v1/checkout/drafts/${draftId}`)
        .set('Cookie', credential.accessCookie);
    }

    function updateCartItem(credential: Credential, cartItemId: string, quantity: number) {
      return request(server(app))
        .patch(`/api/v1/cart/items/${cartItemId}`)
        .set('Cookie', credential.accessCookie)
        .set('Origin', allowedOrigin)
        .set('Sec-Fetch-Site', 'same-origin')
        .set('X-CSRF-Token', credential.csrfToken)
        .send({ quantity });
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

    void test('creates an owned Draft from freshly recalculated Cart totals', async () => {
      const credential = await customer();
      const shippingAddressId = await address(credential.id);
      const currentCart = await cart(credential.id);
      const selectedDate = deliveryDate();
      const response = await createDraft(credential, {
        shippingAddressId,
        deliveryDate: selectedDate,
        deliverySlotId: 'slot_09_12',
        reviewedCartUpdatedAt: currentCart.updatedAt.toISOString(),
      }).expect(201);
      const result = body<SuccessEnvelope>(response).singleResult;
      assert.deepEqual(
        {
          shippingAddressId: result.shippingAddressId,
          deliveryDate: result.deliveryDate,
          deliverySlotId: result.deliverySlotId,
          distinctItemsCount: result.distinctItemsCount,
          totalQuantity: result.totalQuantity,
          originalItemsTotal: result.originalItemsTotal,
          payableItemsTotal: result.payableItemsTotal,
          totalDiscount: result.totalDiscount,
          currency: result.currency,
        },
        {
          shippingAddressId,
          deliveryDate: selectedDate,
          deliverySlotId: 'slot_09_12',
          distinctItemsCount: 1,
          totalQuantity: 2,
          originalItemsTotal: 20_000,
          payableItemsTotal: 15_000,
          totalDiscount: 5_000,
          currency: 'IRR',
        },
      );
      assert.equal(new Date(result.expiresAt).getTime() - Date.now() > 14 * 60_000, true);
      await getDraft(credential, result.id).expect(200);
      await updateCartItem(credential, currentCart.cartItemId, 3).expect(200);
      const invalidated = await getDraft(credential, result.id).expect(409);
      assertError(invalidated, 409, 'CHECKOUT_DRAFT_UNAVAILABLE');
    });

    void test('publishes the Checkout Draft request, response and conflict contracts in OpenAPI', async () => {
      const response = await request(server(app)).get('/api/docs-json').expect(200);
      const operation = body<OpenApiDocument>(response).paths['/api/v1/checkout/drafts'];
      const createOperation = operation?.post;
      assert.ok(createOperation);
      assert.deepEqual(Object.keys(createOperation.responses).sort(), [
        '201',
        '400',
        '401',
        '403',
        '404',
        '409',
        '500',
      ]);
      const readOperation = body<OpenApiDocument>(response).paths[
        '/api/v1/checkout/drafts/{draftId}'
      ];
      const getOperation = readOperation?.get;
      assert.ok(getOperation);
      assert.deepEqual(Object.keys(getOperation.responses).sort(), [
        '200',
        '400',
        '401',
        '404',
        '409',
        '500',
      ]);
    });

    void test('isolates address and Draft ownership without revealing another Customer data', async () => {
      const owner = await customer();
      const other = await customer();
      const ownerAddressId = await address(owner.id);
      const otherAddressId = await address(other.id);
      const currentCart = await cart(owner.id);
      const payload = {
        deliveryDate: deliveryDate(),
        deliverySlotId: 'slot_12_15',
        reviewedCartUpdatedAt: currentCart.updatedAt.toISOString(),
      };

      const foreignAddress = await createDraft(owner, {
        ...payload,
        shippingAddressId: otherAddressId,
      }).expect(404);
      assertError(foreignAddress, 404, 'CHECKOUT_ADDRESS_NOT_FOUND');

      const created = body<SuccessEnvelope>(
        await createDraft(owner, { ...payload, shippingAddressId: ownerAddressId }).expect(201),
      ).singleResult;
      const foreignDraft = await getDraft(other, created.id).expect(404);
      assertError(foreignDraft, 404, 'CHECKOUT_DRAFT_NOT_FOUND');
    });

    void test('rejects a changed Cart and unavailable inventory before persistence', async () => {
      const credential = await customer();
      const shippingAddressId = await address(credential.id);
      const currentCart = await cart(credential.id);
      await prisma.cart.update({
        where: { id: currentCart.id },
        data: { updatedAt: new Date(currentCart.updatedAt.getTime() + 1_000) },
      });
      const stale = await createDraft(credential, {
        shippingAddressId,
        deliveryDate: deliveryDate(),
        deliverySlotId: 'slot_15_18',
        reviewedCartUpdatedAt: currentCart.updatedAt.toISOString(),
      }).expect(409);
      assertError(stale, 409, 'CHECKOUT_CART_CHANGED');

      const refreshedCart = await prisma.cart.findUniqueOrThrow({
        where: { id: currentCart.id },
        select: { updatedAt: true },
      });
      await prisma.inventory.update({
        where: { variantId: currentCart.variantId },
        data: { onHandQuantity: 1, version: { increment: 1 } },
      });
      const unavailable = await createDraft(credential, {
        shippingAddressId,
        deliveryDate: deliveryDate(),
        deliverySlotId: 'slot_15_18',
        reviewedCartUpdatedAt: refreshedCart.updatedAt.toISOString(),
      }).expect(409);
      assertError(unavailable, 409, 'CHECKOUT_CART_UNAVAILABLE');
      assert.equal(await prisma.checkoutDraft.count(), 0);
    });

    void test('rejects malformed slots and unavailable dates and reports expiry', async () => {
      const credential = await customer();
      const shippingAddressId = await address(credential.id);
      const currentCart = await cart(credential.id);
      const base = {
        shippingAddressId,
        deliveryDate: deliveryDate(),
        reviewedCartUpdatedAt: currentCart.updatedAt.toISOString(),
      };
      const invalidSlot = await createDraft(credential, {
        ...base,
        deliverySlotId: 'slot_unknown',
      }).expect(400);
      assertError(invalidSlot, 400, 'VALIDATION_FAILED');
      const invalidDate = await createDraft(credential, {
        ...base,
        deliveryDate: deliveryDate(0),
        deliverySlotId: 'slot_18_21',
      }).expect(409);
      assertError(invalidDate, 409, 'CHECKOUT_DELIVERY_DATE_INVALID');

      const draft = body<SuccessEnvelope>(
        await createDraft(credential, { ...base, deliverySlotId: 'slot_18_21' }).expect(201),
      ).singleResult;
      const createdAt = new Date(Date.now() - 20 * 60_000);
      await prisma.checkoutDraft.update({
        where: { id: draft.id },
        data: { createdAt, expiresAt: new Date(createdAt.getTime() + 15 * 60_000) },
      });
      const expired = await getDraft(credential, draft.id).expect(409);
      assertError(expired, 409, 'CHECKOUT_DRAFT_EXPIRED');
    });

    void test('enforces 500 active Drafts per delivery date and slot while ignoring expiry', async () => {
      const credential = await customer();
      const shippingAddressId = await address(credential.id);
      const currentCart = await cart(credential.id);
      const holder = await customer();
      const holderAddressId = await address(holder.id);
      const holderCart = await cart(holder.id);
      const selectedDate = deliveryDate();
      const expiresAt = new Date(Date.now() + 15 * 60_000);
      await prisma.checkoutDraft.createMany({
        data: Array.from({ length: DELIVERY_SLOT_DRAFT_CAPACITY }, () => ({
          customerId: holder.id,
          cartId: holderCart.id,
          shippingAddressId: holderAddressId,
          deliveryDate: new Date(`${selectedDate}T00:00:00.000Z`),
          deliverySlotId: 'slot_09_12',
          reviewedCartUpdatedAt: holderCart.updatedAt,
          distinctItemsCount: 1,
          totalQuantity: 2,
          originalItemsTotal: 20_000n,
          payableItemsTotal: 15_000n,
          totalDiscount: 5_000n,
          expiresAt,
        })),
      });
      const full = await createDraft(credential, {
        shippingAddressId,
        deliveryDate: selectedDate,
        deliverySlotId: 'slot_09_12',
        reviewedCartUpdatedAt: currentCart.updatedAt.toISOString(),
      }).expect(409);
      assertError(full, 409, 'CHECKOUT_DELIVERY_SLOT_FULL');

      await prisma.checkoutDraft.updateMany({
        where: { customerId: holder.id },
        data: {
          createdAt: new Date(Date.now() - 20 * 60_000),
          expiresAt: new Date(Date.now() - 5 * 60_000),
        },
      });
      await createDraft(credential, {
        shippingAddressId,
        deliveryDate: selectedDate,
        deliverySlotId: 'slot_09_12',
        reviewedCartUpdatedAt: currentCart.updatedAt.toISOString(),
      }).expect(201);
    });
  },
);
