import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ProductResponse } from '../features/products/product/hooks/use-get-product-by-id';

void test('includes rating and array-shaped specifications in the Product contract', () => {
  const response = {
    statusCode: 200,
    hasError: false,
    message: 'محصول دریافت شد.',
    code: 'PRODUCT_FETCHED',
    count: 1,
    result: null,
    singleResult: {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'پیراهن',
      description: 'توضیحات',
      category: { id: '22222222-2222-4222-8222-222222222222', name: 'پیراهن' },
      image: '',
      alt: '',
      original_price: 1_000,
      final_price: 1_000,
      discount: 0,
      currency: 'IRR',
      quantity: 1,
      isAvailable: true,
      isFavorite: false,
      rate: { rateScore: 4.5, rateCount: 2 },
      reviews: {
        items: [
          {
            id: '33333333-3333-4333-8333-333333333333',
            firstName: 'علی',
            lastName: 'احمدی',
            text: 'کیفیت محصول خوب بود.',
            createdAt: '2026-12-02T10:30:00.000Z',
            rating: 4,
          },
        ],
        page: 1,
        pageSize: 5,
        totalItems: 1,
        totalPages: 1,
      },
      specifications: [
        { title: 'جنس', description: 'کتان' },
        { title: 'کشور سازنده', description: 'ایران' },
      ],
      mainSpecs: [
        { title: 'جنس', description: 'کتان' },
        { title: 'پلی استر', description: '10 درصد' },
      ],
      categoryPath: [],
      variants: [
        {
          id: '44444444-4444-4444-8444-444444444444',
          size: 'medium',
          color: null,
          quantity: 2,
          isAvailable: true,
          image: null,
        },
      ],
    },
    details: null,
  } as const satisfies ProductResponse;

  assert.deepEqual(response.singleResult.mainSpecs, [
    { title: 'جنس', description: 'کتان' },
    { title: 'پلی استر', description: '10 درصد' },
  ]);
  assert.deepEqual(response.singleResult.rate, { rateScore: 4.5, rateCount: 2 });
  assert.equal(response.singleResult.reviews.items[0]?.rating, 4);
  assert.equal(response.singleResult.variants[0]?.quantity, 2);
});
