import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { createDeliveryDays } from '../features/(checkout)/shipping/utils/create-delivery-days';

const shippingDateSource = readFileSync(
  resolve(
    __dirname,
    '..',
    '..',
    'features/(checkout)/shipping/components/subsets/shipping-date-time/subsets/shipping-date.tsx',
  ),
  'utf8',
);

const shippingDateTimeSource = readFileSync(
  resolve(
    __dirname,
    '..',
    '..',
    'features/(checkout)/shipping/components/subsets/shipping-date-time/shipping-date-time.tsx',
  ),
  'utf8',
);

const shippingTimeSource = readFileSync(
  resolve(
    __dirname,
    '..',
    '..',
    'features/(checkout)/shipping/components/subsets/shipping-date-time/subsets/shipping-time.tsx',
  ),
  'utf8',
);

void test('Shipping days use Tehran Persian dates from day two through day ten', () => {
  const deliveryDays = createDeliveryDays(new Date('2026-12-10T20:45:00.000Z'));

  assert.equal(deliveryDays.length, 9);
  assert.equal(deliveryDays[0]?.date, '2026-12-13');
  assert.equal(deliveryDays.at(-1)?.date, '2026-12-21');
  assert.ok(deliveryDays.every((day) => day.weekday && day.formattedDate));
  assert.match(shippingDateSource, /type="radio"/u);
  assert.match(shippingDateSource, /overflow-x-auto/u);
  assert.match(shippingDateSource, /peer-focus-visible:outline-2/u);
});

// هر انتخاب‌گر باید State خود را از Store بخواند و والد فقط composition را نگه دارد.
void test('Shipping controls use the checkout store without selection props', () => {
  assert.match(shippingDateSource, /useCheckoutStore/u);
  assert.match(shippingTimeSource, /useCheckoutStore/u);
  assert.doesNotMatch(shippingDateTimeSource, /useCheckoutStore|deliveryDate|deliverySlotId/u);
});
