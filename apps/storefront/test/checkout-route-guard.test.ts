import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { AppRoutes } from '../constants/appRoues';
import {
  getCheckoutRouteRedirect,
  type CheckoutRouteValidationInput,
} from '../features/(checkout)/checkout/utils/get-checkout-route-redirect';

const validInput: CheckoutRouteValidationInput = {
  pathname: AppRoutes.checkoutReview,
  cartExists: true,
  isCheckoutEligible: true,
  cartUpdatedAt: '2026-12-10T10:00:00.000Z',
  reviewedCartUpdatedAt: '2026-12-10T10:00:00.000Z',
  shippingAddressId: 'address-1',
  currentAddressIds: ['address-1'],
  deliveryDate: '2026-12-13',
  validDeliveryDates: ['2026-12-13'],
  deliverySlotId: 'slot_09_12',
  validDeliverySlotIds: ['slot_09_12'],
};

// Guard باید فقط هنگام نبود دادهٔ لازم صفحه را مسدود کند و Loading دیداری نشان دهد.
void test('route guard shows visible loading only while required data is unavailable', () => {
  const guardSource = readFileSync(
    resolve(
      __dirname,
      '..',
      '..',
      'features/(checkout)/checkout/wrapper/checkout-route-guard.tsx',
    ),
    'utf8',
  );
  const routeCheck = guardSource.match(
    /const isCheckingRoute =([\s\S]*?);\n  const isChecking/u,
  )?.[1];

  assert.ok(routeCheck);
  assert.match(routeCheck, /cartQuery\.isPending && cartQuery\.data === undefined/u);
  assert.match(routeCheck, /addressesQuery\.isPending/u);
  assert.doesNotMatch(routeCheck, /isFetching/u);
  assert.match(guardSource, /if \(isChecking\) \{\n    return <UiLoading fullscreen \/>;/u);
});

// ورود مستقیم به Shipping بدون تأیید نسخه فعلی Cart باید به مرحله Cart برگردد.
void test('shipping redirects to cart without a current reviewed cart', () => {
  assert.equal(
    getCheckoutRouteRedirect({
      ...validInput,
      pathname: AppRoutes.checkoutShipping,
      reviewedCartUpdatedAt: null,
    }),
    AppRoutes.checkoutCart,
  );
});

// Review باید نخست Cart و سپس تمام انتخاب‌های معتبر مرحله ارسال را الزام کند.
void test('review redirects to the latest valid checkout step', () => {
  assert.equal(
    getCheckoutRouteRedirect({ ...validInput, reviewedCartUpdatedAt: 'stale-cart' }),
    AppRoutes.checkoutCart,
  );
  assert.equal(
    getCheckoutRouteRedirect({ ...validInput, shippingAddressId: null }),
    AppRoutes.checkoutShipping,
  );
  assert.equal(
    getCheckoutRouteRedirect({ ...validInput, validDeliveryDates: [] }),
    AppRoutes.checkoutShipping,
  );
  assert.equal(
    getCheckoutRouteRedirect({ ...validInput, validDeliverySlotIds: [] }),
    AppRoutes.checkoutShipping,
  );
  assert.equal(getCheckoutRouteRedirect(validInput), null);
});
