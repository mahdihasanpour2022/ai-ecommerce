import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, test } from 'node:test';

import type { Prisma } from '../src/generated/prisma/client.js';
import { productRatingAggregates } from '../src/rating/rating.aggregate.js';

void describe('Product rating batched aggregate query', () => {
  void test('loads every product in one aggregate query and maps the grouped rows', async () => {
    const firstProductId = randomUUID();
    const secondProductId = randomUUID();
    let queryCount = 0;
    const client = {
      // اجرای query را می‌شمارد تا رشد تعداد محصولات باعث الگوی N+1 نشود.
      $queryRaw: () => {
        queryCount += 1;
        return Promise.resolve([
          { productId: firstProductId, rateScore: 4.3, rateCount: 3 },
          { productId: secondProductId, rateScore: 5, rateCount: 1 },
        ]);
      },
    } as unknown as Pick<Prisma.TransactionClient, '$queryRaw'>;

    const result = await productRatingAggregates(client, [firstProductId, secondProductId]);

    assert.equal(queryCount, 1);
    assert.deepEqual(result.get(firstProductId), { rateScore: 4.3, rateCount: 3 });
    assert.deepEqual(result.get(secondProductId), { rateScore: 5, rateCount: 1 });
  });

  void test('skips the database when the requested product page is empty', async () => {
    let queryCount = 0;
    const client = {
      // صفحه خالی نباید query تجمیعی بی‌استفاده به دیتابیس بفرستد.
      $queryRaw: () => {
        queryCount += 1;
        return Promise.resolve([]);
      },
    } as unknown as Pick<Prisma.TransactionClient, '$queryRaw'>;

    const result = await productRatingAggregates(client, []);

    assert.equal(queryCount, 0);
    assert.equal(result.size, 0);
  });
});
