import { UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { useInfiniteProductReviews } from '@/features/products/product/hooks/use-review';
import type { ProductReviewPage } from '@/features/products/product/interfaces/productReview';
import userAvatar from '@/public/assets/product/comment/user-avatar.webp';
import { useMemo, useState } from 'react';
import { mergeProductReviewPages } from '../review-feed';
import { StarRating } from '../starRating';

interface ProductReviewsPanelProps {
  readonly productId: string;
  readonly initialReviews: ProductReviewPage;
}

const formatReviewDate = (value: string) =>
  new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Tehran',
  }).format(new Date(value));

export const ProductReviewsPanel = ({ productId, initialReviews }: ProductReviewsPanelProps) => {
  const [showAllReviews, setShowAllReviews] = useState(false);
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isError,
    isFetchNextPageError,
    isFetching,
    isFetchingNextPage,
    isLoading,
    loadMoreRef,
    refetch,
  } = useInfiniteProductReviews(
    productId,
    initialReviews.pageSize,
    showAllReviews && initialReviews.totalPages > 1,
  );
  const additionalReviewPages = useMemo(
    () => data?.pages.map((page) => page.result) ?? [],
    [data?.pages],
  );
  const productReviews = useMemo(
    () => mergeProductReviewPages(initialReviews.items, additionalReviewPages),
    [additionalReviewPages, initialReviews.items],
  );

  const retryReviews = () => {
    void (isFetchNextPageError ? fetchNextPage() : refetch());
  };

  return (
    <div className="border-foreground/10 relative min-h-48 w-full rounded-xl border lg:min-h-0 lg:w-1/2">
      <div className="flex h-full w-full flex-col p-4 lg:absolute lg:inset-0">
        <UiP
          variant="style_7"
          className="border-nice-red w-fit shrink-0 border-b pb-2 font-bold! opacity-90"
        >
          دیدگاه خریداران :
        </UiP>

        <div
          className="flex min-h-0 w-full flex-1 flex-col items-start justify-start gap-4 overflow-y-auto pt-4 pl-1"
          tabIndex={0}
          aria-label="فهرست دیدگاه خریداران"
        >
          {productReviews.length === 0 ? (
            <UiSpan variant="style_2" className="h-full! w-full pt-2">
              هنوز دیدگاهی برای این محصول ثبت نشده است.
            </UiSpan>
          ) : (
            <>
              {productReviews.map(({ id, firstName, lastName, createdAt, text, rating }) => (
                <article
                  key={id}
                  className="border-foreground/5 flex w-full flex-col items-start justify-start gap-2 border-b pb-3"
                >
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center justify-start gap-2">
                      <UiImage
                        className="h-5! w-5! opacity-50"
                        src={userAvatar}
                        alt=""
                        width={28}
                        height={28}
                      />
                      <div className="flex items-center justify-start gap-1">
                        <UiSpan variant="style_7">{firstName}</UiSpan>
                        <UiSpan variant="style_7">{lastName}</UiSpan>
                      </div>
                    </div>
                    <UiSpan variant="style_16">{formatReviewDate(createdAt)}</UiSpan>
                  </div>
                  {rating === null ? null : (
                    <StarRating
                      readOnly
                      value={rating}
                      label={`امتیاز ${firstName} ${lastName} به محصول`}
                      starClassName="size-3!"
                    />
                  )}
                  <UiSpan variant="style_6" className="w-full pb-1">
                    {text}
                  </UiSpan>
                </article>
              ))}
              {!showAllReviews && initialReviews.totalPages > 1 ? (
                <UiButton
                  variant="style_10"
                  size="medium"
                  className="w-full! shrink-0"
                  onClick={() => setShowAllReviews(true)}
                >
                  نمایش همه دیدگاه‌ها
                </UiButton>
              ) : null}
              {showAllReviews && isLoading ? (
                <div
                  className="flex min-h-12 w-full items-center justify-center gap-2"
                  role="status"
                  aria-live="polite"
                >
                  <span
                    aria-hidden="true"
                    className="border-foreground/20 border-t-nice-red size-5 animate-spin rounded-full border-2"
                  />
                  <UiSpan variant="style_2">در حال دریافت دیدگاه‌های بیشتر…</UiSpan>
                </div>
              ) : null}
              {showAllReviews && isError && error ? (
                <div className="flex w-full flex-col items-start gap-3" role="alert">
                  <UiSpan variant="style_2" className="w-full whitespace-normal!">
                    {error.message}
                  </UiSpan>
                  <UiButton
                    variant="style_10"
                    size="small"
                    loading={isFetching}
                    onClick={retryReviews}
                  >
                    تلاش دوباره
                  </UiButton>
                </div>
              ) : null}
              {showAllReviews && !isError && (hasNextPage || isFetchingNextPage) ? (
                <div
                  ref={loadMoreRef}
                  className="flex min-h-12 w-full items-center justify-center"
                  role="status"
                  aria-live="polite"
                >
                  {isFetchingNextPage ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="border-foreground/20 border-t-nice-red size-5 animate-spin rounded-full border-2"
                      />
                      <span className="sr-only">در حال دریافت دیدگاه‌های بیشتر…</span>
                    </>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
