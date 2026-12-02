import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  completeReviewSubmission,
  submitReviewSingleFlight,
} from '../features/products/product/components/modals/comment/review-submission';
import {
  resolveReviewAction,
  resolveReviewControlState,
} from '../features/products/product/components/subsets/productRateComments/rating';

const purchaserEligibility = {
  canRate: true,
  myRate: null,
  canReview: true,
  myReview: null,
};

// رفتار دکمه و دلیل قابل‌مشاهده را برای خریدار واجد شرایط و مشتری فاقد خرید پوشش می‌دهد.
void test('allows a purchaser to review and explains why a non-purchaser cannot', () => {
  const purchaserControl = resolveReviewControlState({
    authStatus: 'authenticated',
    eligibility: purchaserEligibility,
    eligibilityError: false,
    eligibilityPending: false,
  });
  assert.deepEqual(purchaserControl, { disabled: false, reason: null });
  assert.equal(resolveReviewAction('authenticated', true), 'submit');

  const nonPurchaserControl = resolveReviewControlState({
    authStatus: 'authenticated',
    eligibility: { ...purchaserEligibility, canRate: false, canReview: false },
    eligibilityError: false,
    eligibilityPending: false,
  });
  assert.deepEqual(nonPurchaserControl, {
    disabled: true,
    reason: 'فقط خریداران این محصول می‌توانند دیدگاه ثبت کنند.',
  });
  assert.equal(resolveReviewAction('authenticated', false), 'none');
});

// تک‌پرواز بودن درخواست و نتیجه‌های موفق و ناموفق فرم را بدون وابستگی به چیدمان مودال می‌سنجد.
void test('keeps review submission single-flight and preserves text after failure', async () => {
  const activeRequest = { current: null as Promise<{ message: string }> | null };
  const events: string[] = [];
  let comment = 'متن دیدگاه من';
  let requestCount = 0;
  let releaseRequest: (() => void) | undefined;
  const pendingRequest = new Promise<void>((resolve) => {
    releaseRequest = resolve;
  });

  const successfulSubmission = completeReviewSubmission({
    comment,
    submitReview: (submittedComment) =>
      submitReviewSingleFlight(activeRequest, async () => {
        requestCount += 1;
        assert.equal(submittedComment, comment);
        await pendingRequest;
        events.push('success-toast');
        return { message: 'دیدگاه ثبت شد.' };
      }),
    onSuccess: () => {
      comment = '';
      events.push('modal-closed');
    },
    onFailure: () => events.push('focus-restored'),
  });
  const firstRequest = activeRequest.current;
  const repeatedRequest = submitReviewSingleFlight(activeRequest, async () => {
    requestCount += 1;
    return { message: 'درخواست تکراری' };
  });

  assert.equal(repeatedRequest, firstRequest);
  assert.equal(requestCount, 1);
  assert.equal(comment, 'متن دیدگاه من');
  assert.equal(events.length, 0);

  releaseRequest?.();
  await successfulSubmission;
  assert.equal(activeRequest.current, null);
  assert.equal(comment, '');
  assert.deepEqual(events, ['success-toast', 'modal-closed']);

  comment = 'متنی که باید حفظ شود';
  await completeReviewSubmission({
    comment,
    submitReview: async () => {
      events.push('failure-toast');
      throw new Error('ثبت دیدگاه ناموفق بود.');
    },
    onSuccess: () => events.push('modal-closed'),
    onFailure: () => events.push('focus-restored'),
  });
  assert.equal(comment, 'متنی که باید حفظ شود');
  assert.deepEqual(events.slice(-2), ['failure-toast', 'focus-restored']);
});
