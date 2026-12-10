import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { selectDeliveryDate } from '../features/(checkout)/shopping/components/subsets/shipping-date-time/delivery-date-time-selection';
import { createDeliveryDays } from '../features/(checkout)/shopping/utils/create-delivery-days';

const shippingDateSource = readFileSync(
  resolve(
    __dirname,
    '..',
    '..',
    'features/(checkout)/shopping/components/subsets/shipping-date-time/subsets/shipping-date.tsx',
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

// تغییر تاریخ نباید شناسه بازه متعلق به تاریخ قبلی را نگه دارد.
void test('Changing the delivery date clears the previously selected slot', () => {
  const nextSelection = selectDeliveryDate(
    { deliveryDate: '2026-12-13', deliverySlotId: 'slot_09_12' },
    '2026-12-14',
  );

  assert.deepEqual(nextSelection, {
    deliveryDate: '2026-12-14',
    deliverySlotId: null,
  });
});
