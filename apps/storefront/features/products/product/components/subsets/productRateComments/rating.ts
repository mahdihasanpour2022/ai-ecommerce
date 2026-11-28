import type { ApiResponse } from '@/app/http/api-response';

export interface RatingEligibility {
  readonly canRate: boolean;
  readonly myRate: number | null;
  readonly canReview: boolean;
  readonly myReview: string | null;
}

export interface RatingMutationResult {
  readonly productId: string;
  readonly score: number;
}

export interface SubmitRatingVariables {
  readonly score: number;
}

export type RatingAuthStatus = 'anonymous' | 'authenticated' | 'loading' | 'unavailable';

export interface RatingControlStateInput {
  readonly authStatus: RatingAuthStatus;
  readonly eligibility: RatingEligibility | undefined;
  readonly eligibilityError: boolean;
  readonly eligibilityPending: boolean;
  readonly mutationPending: boolean;
}

export interface RatingControlState {
  readonly disabled: boolean;
  readonly reason: string | null;
}

interface RatingFailure {
  readonly kind: string;
  readonly message: string;
}

const RATING_SUBMIT_FALLBACK = 'ارسال امتیاز شما با خطا مواجه بود';

export type RatingEligibilityResponse = ApiResponse<null, RatingEligibility, null>;
export type RatingMutationResponse = ApiResponse<null, RatingMutationResult, null>;

const ratingRootKey = ['product-rating'] as const;

export const ratingKeys = {
  all: ratingRootKey,
  eligibility: (productId: string) => [...ratingRootKey, 'eligibility', productId] as const,
};

// وضعیت دسترسی و دلیل قابل‌نمایش کنترل امتیاز را از حقایق احراز هویت و صلاحیت می‌سازد.
export function resolveRatingControlState({
  authStatus,
  eligibility,
  eligibilityError,
  eligibilityPending,
  mutationPending,
}: RatingControlStateInput): RatingControlState {
  const isLoading =
    authStatus === 'loading' || (authStatus === 'authenticated' && eligibilityPending);
  const disabled =
    isLoading ||
    authStatus === 'unavailable' ||
    mutationPending ||
    eligibilityError ||
    (authStatus === 'authenticated' && eligibility?.canRate !== true);

  if (authStatus === 'anonymous') {
    return { disabled, reason: 'برای ثبت امتیاز وارد حساب کاربری شوید.' };
  }
  if (authStatus === 'unavailable' || eligibilityError) {
    return {
      disabled,
      reason: 'امکان بررسی دسترسی امتیازدهی در حال حاضر وجود ندارد.',
    };
  }
  if (isLoading) {
    return { disabled, reason: 'در حال بررسی امکان امتیازدهی شما…' };
  }
  if (eligibility?.canRate === false) {
    return {
      disabled,
      reason: 'فقط خریداران این محصول می‌توانند امتیاز ثبت کنند.',
    };
  }
  return { disabled, reason: null };
}

// موفقیت ثبت امتیاز را پس از همگام‌سازی cache اعلام می‌کند تا داده تازه پیش از پایان عملیات آماده باشد.
export async function completeRatingSuccess(
  updateEligibility: () => void,
  invalidateDetail: () => Promise<unknown>,
  showSuccess: () => void,
): Promise<void> {
  updateEligibility();
  await invalidateDetail();
  showSuccess();
}

// خطای HTTP را با پیام امن Backend و خطای انتقال را با پیام جایگزین به کاربر اعلام می‌کند.
export function completeRatingFailure(
  error: RatingFailure,
  showFailure: (message: string) => void,
): void {
  showFailure(error.kind === 'http' ? error.message : RATING_SUBMIT_FALLBACK);
}
