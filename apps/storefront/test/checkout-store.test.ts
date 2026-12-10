import assert from 'node:assert/strict';
import test from 'node:test';
import { checkoutStore } from '../features/(checkout)/checkout/store/checkout-store';

// reset باید تمام داده‌های موقت Checkout را بدون باقی‌گذاشتن داده هویتی پاک کند.
void test('resetCheckout clears the complete checkout flow state', () => {
  const actions = checkoutStore.getState();
  actions.markCartReviewed('2026-12-10T10:00:00.000Z');
  actions.selectShippingAddress('address-1');
  actions.selectDeliveryDate('2026-12-13');
  actions.selectDeliverySlot('slot_09_12');

  checkoutStore.getState().resetCheckout();

  const state = checkoutStore.getState();
  assert.equal(state.reviewedCartUpdatedAt, null);
  assert.equal(state.shippingAddressId, null);
  assert.equal(state.deliveryDate, null);
  assert.equal(state.deliverySlotId, null);
});

// نامعتبرشدن Cart باید تأیید Cart و تمام انتخاب‌های مراحل بعد را یکجا پاک کند.
void test('invalidateAfterCartChange clears every checkout flow field', () => {
  const actions = checkoutStore.getState();
  actions.markCartReviewed('2026-12-10T10:00:00.000Z');
  actions.selectShippingAddress('address-1');
  actions.selectDeliveryDate('2026-12-13');
  actions.selectDeliverySlot('slot_09_12');

  checkoutStore.getState().invalidateAfterCartChange();

  const state = checkoutStore.getState();
  assert.equal(state.reviewedCartUpdatedAt, null);
  assert.equal(state.shippingAddressId, null);
  assert.equal(state.deliveryDate, null);
  assert.equal(state.deliverySlotId, null);
});

// تأیید نسخه جدید Cart باید آدرس، تاریخ و بازه متعلق به نسخه قبلی را نامعتبر کند.
void test('markCartReviewed invalidates downstream state when the Cart version changes', () => {
  const actions = checkoutStore.getState();
  actions.markCartReviewed('2026-12-10T10:00:00.000Z');
  actions.selectShippingAddress('address-1');
  actions.selectDeliveryDate('2026-12-13');
  actions.selectDeliverySlot('slot_09_12');

  checkoutStore.getState().markCartReviewed('2026-12-10T10:05:00.000Z');

  const state = checkoutStore.getState();
  assert.equal(state.reviewedCartUpdatedAt, '2026-12-10T10:05:00.000Z');
  assert.equal(state.shippingAddressId, null);
  assert.equal(state.deliveryDate, null);
  assert.equal(state.deliverySlotId, null);
});

// تغییر تاریخ باید فقط بازه وابسته به تاریخ قبلی را پاک کند.
void test('selectDeliveryDate clears the previously selected delivery slot', () => {
  checkoutStore.getState().resetCheckout();
  checkoutStore.getState().selectDeliveryDate('2026-12-13');
  checkoutStore.getState().selectDeliverySlot('slot_09_12');

  checkoutStore.getState().selectDeliveryDate('2026-12-14');

  const state = checkoutStore.getState();
  assert.equal(state.deliveryDate, '2026-12-14');
  assert.equal(state.deliverySlotId, null);
});

// انتخاب تاریخ و بازه باید هنگام جابه‌جایی Client-side تا زمان بازنشانی Checkout در Store باقی بماند.
void test('delivery selection remains available from the shared checkout store', () => {
  checkoutStore.getState().resetCheckout();
  checkoutStore.getState().selectDeliveryDate('2026-12-13');
  checkoutStore.getState().selectDeliverySlot('slot_09_12');

  const stateAfterNavigation = checkoutStore.getState();
  assert.equal(stateAfterNavigation.deliveryDate, '2026-12-13');
  assert.equal(stateAfterNavigation.deliverySlotId, 'slot_09_12');
});

// نامعتبرشدن آدرس باید فقط انتخاب ارسال را پاک کند و تأیید Cart را نگه دارد.
void test('selectShippingAddress clears an unavailable address without copying address data', () => {
  checkoutStore.getState().resetCheckout();
  checkoutStore.getState().markCartReviewed('2026-12-10T10:00:00.000Z');
  checkoutStore.getState().selectShippingAddress('address-1');

  checkoutStore.getState().selectShippingAddress(null);

  const state = checkoutStore.getState();
  assert.equal(state.shippingAddressId, null);
  assert.equal(state.reviewedCartUpdatedAt, '2026-12-10T10:00:00.000Z');
  assert.equal('shippingAddress' in state, false);
});
