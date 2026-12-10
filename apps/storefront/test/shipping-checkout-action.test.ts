import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getShippingCheckoutBlocker,
  type ShippingCheckoutValidationInput,
} from '../features/(checkout)/shopping/utils/get-shipping-checkout-blocker';

const validInput: ShippingCheckoutValidationInput = {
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
  queriesLoading: false,
  queriesFailed: false,
};

// ترکیب کامل و معتبر داده‌ها باید تنها حالت مجاز برای ادامه Checkout باشد.
void test('shipping checkout validation accepts complete current state', () => {
  assert.equal(getShippingCheckoutBlocker(validInput), null);
});

// هر پیش‌نیاز اصلی نامعتبر باید دکمه ادامه را با یک دلیل قابل‌فهم مسدود کند.
void test('shipping checkout validation blocks the main invalid state combinations', () => {
  const invalidInputs: readonly ShippingCheckoutValidationInput[] = [
    { ...validInput, cartExists: false },
    { ...validInput, isCheckoutEligible: false },
    { ...validInput, reviewedCartUpdatedAt: 'stale-cart-version' },
    { ...validInput, shippingAddressId: null },
    { ...validInput, currentAddressIds: [] },
    { ...validInput, deliveryDate: null },
    { ...validInput, validDeliveryDates: [] },
    { ...validInput, deliverySlotId: null },
    { ...validInput, validDeliverySlotIds: [] },
    { ...validInput, queriesLoading: true },
    { ...validInput, queriesFailed: true },
  ];

  for (const input of invalidInputs) {
    assert.ok(getShippingCheckoutBlocker(input));
  }
});
