import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { ProductReviewsResponse } from '../features/products/product/hooks/use-review';

void test('models the paginated public Product review contract', () => {
  const response = {
    statusCode: 200,
    hasError: false,
    message: 'دیدگاه‌های محصول دریافت شدند.',
    code: 'PRODUCT_REVIEWS_FETCHED',
    count: 1,
    result: [
      {
        id: '11111111-1111-4111-8111-111111111111',
        firstName: 'علی',
        lastName: 'احمدی',
        text: 'کیفیت محصول خوب بود.',
        createdAt: '2026-12-02T10:30:00.000Z',
        rating: 4,
      },
    ],
    singleResult: null,
    details: null,
    page: 1,
    pageSize: 5,
    totalItems: 1,
    totalPages: 1,
  } as const satisfies ProductReviewsResponse;

  assert.equal(response.result[0].rating, 4);
  assert.equal(response.result[0].createdAt, '2026-12-02T10:30:00.000Z');
});
