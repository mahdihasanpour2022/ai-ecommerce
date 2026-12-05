import { UiButton, UiP, UiSpan } from '@/components/shared/ui';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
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
} from '../rating';
import { StarRating } from '../starRating';

interface ProductRatingPanelProps {
  readonly product: UserCommentProduct;
  readonly rate: ProductRate;
}

export const ProductRatingPanel = ({ product, rate }: ProductRatingPanelProps) => {
  const authStatus = useCustomerAuthStore((state) => state.status);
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

  const handleCommentClick = () => {
    const action = resolveReviewAction(authStatus, eligibilityState?.canReview);
    if (action === 'guest') {
      showGuestCommentModal();
      return;
    }
    if (action === 'submit') showUserCommentModal({ product });
  };

  const handleRatingChange = (score: number) => {
    if (authStatus === 'anonymous') {
      showGuestCommentModal();
      return;
    }
    if (authStatus !== 'authenticated' || eligibilityState?.canRate !== true) return;
    void ratingMutation.submitRating(score).catch(() => undefined);
  };

  return (
    <div className="border-foreground/5 h-fit w-full rounded-xl border p-4 lg:w-1/2">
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
  );
};
