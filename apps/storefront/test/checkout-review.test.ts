import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const reviewSource = readFileSync(
  resolve(__dirname, '..', '..', 'features/(checkout)/review/components/review.tsx'),
  'utf8',
);
const paymentDetailsSource = readFileSync(
  resolve(
    __dirname,
    '..',
    '..',
    'features/(checkout)/checkout/components/cartPaymentDetails.tsx',
  ),
  'utf8',
);

// Review باید داده نمایشی را از Queryهای معتبر و فقط شناسه‌های حداقلی Checkout Store بسازد.
void test('review derives final data from backend queries and minimal checkout state', () => {
  assert.match(reviewSource, /useGetCart\(true, false, true\)/u);
  assert.match(reviewSource, /useGetCustomerAddresses\(false\)/u);
  assert.match(reviewSource, /state\.shippingAddressId/u);
  assert.match(reviewSource, /state\.deliveryDate/u);
  assert.match(reviewSource, /state\.deliverySlotId/u);
  assert.match(reviewSource, /selectedAddress\.fullAddress/u);
  assert.match(reviewSource, /createDeliveryDays\(new Date\(\)\)/u);
  assert.match(reviewSource, /deliverySlots\.find/u);
});

// اقلام، مسیرهای ویرایش و اقدام نهایی غیرفعال باید پیش از اتصال امن Order/Payment حاضر باشند.
void test('review renders cart items, edit links, and no browser payment action', () => {
  assert.match(reviewSource, /cart\.items\.map/u);
  assert.match(reviewSource, /href=\{AppRoutes\.checkoutCart\}/u);
  assert.equal((reviewSource.match(/href=\{AppRoutes\.checkoutShipping\}/gu) ?? []).length, 2);

  const finalAction = paymentDetailsSource.match(
    /<UiButton\s+type="button"\s+size="medium"\s+variant="style_5"[\s\S]*?<\/UiButton>/u,
  )?.[0];

  assert.match(paymentDetailsSource, /pathname === AppRoutes\.checkoutReview/u);
  assert.ok(finalAction);
  assert.match(finalAction, /disabled/u);
  assert.doesNotMatch(finalAction, /onClick/u);
});

// قیمت‌های Review باید تا پایان بازخوانی Cart از Backend با داده کش‌شده جایگزین نشوند.
void test('review waits for fresh cart data before showing pricing details', () => {
  assert.match(reviewSource, /cartQuery\.isFetching/u);
  assert.match(reviewSource, /!cartQuery\.isFetchedAfterMount/u);
  assert.match(paymentDetailsSource, /pathname === AppRoutes\.checkoutReview && isFetching/u);
  assert.match(paymentDetailsSource, /isSuccess && cart && !showCartLoading/u);
  assert.match(paymentDetailsSource, /cart\.originalItemsTotal/u);
  assert.match(paymentDetailsSource, /cart\.totalDiscount/u);
  assert.match(paymentDetailsSource, /cart\.payableItemsTotal/u);
});
