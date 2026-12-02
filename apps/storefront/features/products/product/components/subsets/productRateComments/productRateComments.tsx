import { UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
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
import userAvatar from '@/public/assets/product/comment/user-avatar.webp';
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

  const formatReviewDate = (value: string) =>
    new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Tehran',
    }).format(new Date(value));

  interface ProductReview {
    readonly id: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly text: string;
    readonly createdAt: string;
    readonly rating?: number;
  }
  const productReviews: readonly ProductReview[] = [];

  return (
    <section className="flex w-full flex-col items-start justify-start gap-4 pt-6 pb-4">
      <h2 className="text-foreground/80 border-nice-red w-fit border-b-2 px-1 pb-1 text-lg font-bold">
        امتیاز و دیدگاه کاربران
      </h2>
      <div className="flex w-full items-stretch justify-between gap-2">
        <div className="py-4w-full border-foreground/5 h-fit w-1/2 rounded-xl border p-4">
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
        <div className="border-foreground/10 w-1/2 rounded-xl border p-4">
          <UiP
            variant="style_7"
            className="border-nice-red w-fit border-b pb-2 font-bold! opacity-90"
          >
            دیدگاه خریداران :
          </UiP>

          <div className="items-canter flex h-full w-full flex-col justify-start gap-4 pt-4">
            {productReviews.length === 0 ? (
              <UiSpan variant="style_2" className="h-full! w-full pt-2">
                هنوز دیدگاهی برای این محصول ثبت نشده است.
              </UiSpan>
            ) : (
              productReviews.map(({ id, firstName, lastName, createdAt, text }) => (
                <div
                  key={id}
                  className="border-foreground/5 flex w-full flex-col items-start justify-start gap-2 border-b"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center justify-start gap-2">
                      <UiImage
                        className="h-5! w-5! opacity-50"
                        src={userAvatar}
                        alt=""
                        width={28}
                        height={28}
                      />
                      <div className="flex items-center justify-start gap-1">
                        <UiSpan variant="style_7" className="">
                          {firstName}
                        </UiSpan>
                        <UiSpan variant="style_7" className="">
                          {lastName}
                        </UiSpan>
                      </div>
                    </div>
                    <UiSpan variant="style_16" className="">
                      {formatReviewDate(createdAt)}
                    </UiSpan>
                  </div>
                  <UiSpan variant="style_6" className="w-full pb-1">
                    {text}
                  </UiSpan>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
