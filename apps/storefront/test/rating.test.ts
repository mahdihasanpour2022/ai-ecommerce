import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  completeRatingFailure,
  completeRatingSuccess,
  resolveRatingControlState,
} from '../features/products/product/components/subsets/productRateComments/rating';

// غیرفعال‌بودن کنترل و دلیل قابل‌مشاهده برای مشتری فاقد خرید را پوشش می‌دهد.
void test('disables rating for a verified non-purchaser and explains why', () => {
  const state = resolveRatingControlState({
    authStatus: 'authenticated',
    eligibility: { canRate: false, myRate: null, canReview: false, myReview: null },
    eligibilityError: false,
    eligibilityPending: false,
    mutationPending: false,
  });

  assert.deepEqual(state, {
    disabled: true,
    reason: 'فقط خریداران این محصول می‌توانند امتیاز ثبت کنند.',
  });
});

// اعلان موفقیت را تا پایان invalidation معطل می‌کند و مسیر شکست را بدون invalidation نگه می‌دارد.
void test('awaits detail invalidation before success and never invalidates on failure', async () => {
  const events: string[] = [];
  let releaseInvalidation: (() => void) | undefined;
  const invalidation = new Promise<void>((resolve) => {
    releaseInvalidation = resolve;
  });

  const success = completeRatingSuccess(
    () => events.push('eligibility-updated'),
    async () => {
      events.push('detail-invalidated');
      await invalidation;
    },
    () => events.push('success-toast'),
  );

  await Promise.resolve();
  assert.deepEqual(events, ['eligibility-updated', 'detail-invalidated']);
  releaseInvalidation?.();
  await success;
  assert.deepEqual(events, ['eligibility-updated', 'detail-invalidated', 'success-toast']);

  const failureEvents: string[] = [];
  completeRatingFailure(
    { kind: 'http', message: 'امتیاز ثبت نشد.' },
    (message) => failureEvents.push(`failure-toast:${message}`),
  );
  assert.deepEqual(failureEvents, ['failure-toast:امتیاز ثبت نشد.']);
  assert.equal(failureEvents.includes('detail-invalidated'), false);
});
