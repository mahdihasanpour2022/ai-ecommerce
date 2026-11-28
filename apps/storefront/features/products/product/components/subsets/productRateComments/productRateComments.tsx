import { UiButton, UiP, UiSpan } from '@/components/shared/ui';
import { useCustomerAuth } from '@/features/customer-auth/auth-provider';
import { showGuestCommentModal } from '@/features/products/product/components/modals/comment/guest-comment-modal-controller';
import {
  showUserCommentModal,
  type UserCommentProduct,
} from '@/features/products/product/components/modals/comment/user-comment-modal-controller';
import {
  useRatingEligibility,
  useSubmitRating,
} from '@/features/products/product/hooks/use-rating';
import type { ProductRate } from '@/features/products/product/interfaces/productById';
import {
  resolveRatingControlState,
  resolveReviewAction,
  resolveReviewControlState,
} from './rating';
import { StarRating } from './starRating';

interface ProductRateCommentsProps {
  readonly product: UserCommentProduct;
  readonly rate: ProductRate;
}

export const ProductRateComments = ({ product, rate }: ProductRateCommentsProps) => {
  const { status: authStatus } = useCustomerAuth();
  const eligibility = useRatingEligibility(product.id, authStatus === 'authenticated');
  const ratingMutation = useSubmitRating(product.id);
  const eligibilityState = eligibility.data?.singleResult;
  const selectedRate = eligibilityState?.myRate ?? 0;
  const ratingControl = resolveRatingControlState({
    authStatus,
    eligibility: eligibilityState,
    eligibilityError: eligibility.isError,
    eligibilityPending: eligibility.isPending,
    mutationPending: ratingMutation.isPending,
  });
  const reviewControl = resolveReviewControlState({
    authStatus,
    eligibility: eligibilityState,
    eligibilityError: eligibility.isError,
    eligibilityPending: eligibility.isPending,
  });

  // مهمان را به مسیر ورود هدایت می‌کند و مودال دیدگاه را فقط پس از تأیید صلاحیت خرید باز می‌کند.
  const handleCommentClick = () => {
    const action = resolveReviewAction(authStatus, eligibilityState?.canReview);
    if (action === 'guest') {
      showGuestCommentModal();
      return;
    }
    if (action !== 'submit') return;
    showUserCommentModal({ product });
  };

  // مهمان را به ورود هدایت و امتیاز خریدار واجد شرایط را بدون اجازهٔ ارسال هم‌زمان ثبت می‌کند.
  const handleRatingChange = (score: number) => {
    if (authStatus === 'anonymous') {
      showGuestCommentModal();
      return;
    }
    if (authStatus !== 'authenticated' || eligibilityState?.canRate !== true) return;
    void ratingMutation.submitRating(score).catch(() => undefined);
  };

  return (
    <section className="w-full pt-6 pb-4">
      <h2 className="text-foreground/80 border-nice-red w-fit border-b-2 px-1 pb-1 text-lg font-bold">
        امتیاز و دیدگاه کاربران
      </h2>
      <div className="w-full">
        <div className="w-full py-4 md:w-1/2 lg:w-1/3">
          <UiP variant="style_1">
            <UiSpan variant="style_10" className="pl-2 text-2xl!">
              {rate.rateScore}
            </UiSpan>
            از 5
          </UiP>
          <div className="flex w-full items-center justify-start gap-2 pt-3 pb-3">
            <StarRating readOnly value={rate.rateScore} label="میانگین امتیاز محصول" />
            <UiSpan variant="style_6" className="text-2xs! font-medium!">
              از مجموع {rate.rateCount} امتیاز
            </UiSpan>
          </div>
          <div className="border-foreground/10 mt-8 mb-3 rounded-xl border p-3">
            <StarRating
              value={selectedRate}
              containerClassName="w-fit mx-auto"
              label="امتیاز شما به این محصول"
              disabled={ratingControl.disabled}
              onRatingChange={handleRatingChange}
            />
          </div>
          {ratingControl.reason ? (
            <p className="text-foreground/60 mt-2 text-xs" role="status" aria-live="polite">
              {ratingControl.reason}
            </p>
          ) : null}
          <UiButton
            variant="style_10"
            size="medium"
            className="mt-4 w-full"
            disabled={reviewControl.disabled}
            aria-describedby={reviewControl.reason ? 'review-action-reason' : undefined}
            onClick={handleCommentClick}
          >
            ثبت دیدگاه
          </UiButton>
          {reviewControl.reason ? (
            <p
              id="review-action-reason"
              className="text-foreground/60 mt-2 text-xs"
              role="status"
              aria-live="polite"
            >
              {reviewControl.reason}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
};
