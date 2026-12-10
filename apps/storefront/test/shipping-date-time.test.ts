import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { createDeliveryDays } from '../features/(checkout)/shopping/utils/create-delivery-days';

const componentSource = readFileSync(
  resolve(
    __dirname,
    '..',
    '..',
    'features/(checkout)/shopping/components/subsets/shipping-date-time.tsx',
  ),
  'utf8',
);

void test('Shipping days use Tehran Persian dates from day two through day ten', () => {
  const deliveryDays = createDeliveryDays(new Date('2026-12-10T20:45:00.000Z'));

  assert.equal(deliveryDays.length, 9);
  assert.equal(deliveryDays[0]?.id, '2026-12-13');
  assert.equal(deliveryDays.at(-1)?.id, '2026-12-21');
  assert.ok(deliveryDays.every((day) => day.weekday && day.formattedDate));
  assert.match(componentSource, /type="radio"/u);
  assert.match(componentSource, /overflow-x-auto/u);
  assert.match(componentSource, /peer-focus-visible:outline-2/u);
});
