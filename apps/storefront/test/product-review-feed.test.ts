import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mergeProductReviewPages } from '../features/products/product/components/subsets/productRateComments/review-feed';
import type { ProductReview } from '../features/products/product/interfaces/productReview';

const review = (id: string): ProductReview => ({
  id,
  firstName: 'کاربر',
  lastName: id,
  text: `دیدگاه ${id}`,
  createdAt: '2026-12-02T10:30:00.000Z',
  rating: null,
});

void test('keeps embedded reviews first and appends unique infinite pages in order', () => {
  const initial = ['1', '2', '3', '4', '5'].map(review);
  const secondPage = ['5', '6', '7', '8', '9', '10'].map(review);
  const thirdPage = ['11', '12'].map(review);

  assert.deepEqual(
    mergeProductReviewPages(initial, [secondPage, thirdPage]).map(({ id }) => id),
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
  );
});
