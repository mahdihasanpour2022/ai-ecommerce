'use client';

import type { ApiResponse, PaginatedApiResponse } from '@/app/http/api-response';
import { ApiRoutes } from '@/constants/apiRoues';
import { ratingKeys } from '@/features/products/product/components/subsets/productRateComments/rating';
import { submitReviewSingleFlight } from '@/features/products/product/components/modals/comment/review-submission';
import type { ProductReview } from '@/features/products/product/interfaces/productReview';
import { productKeys } from '@/features/products/product/queries/product-query';
import { useRQInfiniteFetcher } from '@/hooks/rq_hooks/use-rq-infinite-fetcher';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import { useCallback, useRef } from 'react';
import { toast } from 'sonner';

interface ReviewMutationResult {
  readonly id: string;
  readonly isPublished: true;
}

interface SubmitReviewVariables {
  readonly text: string;
}

type ReviewMutationResponse = ApiResponse<null, ReviewMutationResult, null>;

export type ProductReviewsResponse = PaginatedApiResponse<readonly ProductReview[]>;

const reviewRootKey = ['product-reviews'] as const;
const FIRST_REMOTE_REVIEW_PAGE = 2;

export const reviewKeys = {
  all: reviewRootKey,
  product: (productId: string) => [...reviewRootKey, 'product', productId] as const,
  infinite: (productId: string, pageSize: number) =>
    [
      ...reviewKeys.product(productId),
      'infinite',
      { pageSize, initialPage: FIRST_REMOTE_REVIEW_PAGE },
    ] as const,
};

export function useInfiniteProductReviews(productId: string, pageSize: number, enabled: boolean) {
  return useRQInfiniteFetcher<ProductReviewsResponse>({
    queryKey: reviewKeys.infinite(productId, pageSize),
    url: ApiRoutes.review(productId),
    pageSize,
    initialPageParam: FIRST_REMOTE_REVIEW_PAGE,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    enabled,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });
}

// ارسال دیدگاه را تک‌پرواز نگه می‌دارد و وضعیت شخصی و فهرست عمومی همان محصول را تازه می‌کند.
export function useSubmitReview(productId: string) {
  const activeRequest = useRef<Promise<ReviewMutationResponse> | null>(null);
  const mutation = useRQSender<ReviewMutationResponse, SubmitReviewVariables>({
    mutationKey: ['product-review', 'submit', productId],
    request: {
      method: 'post',
      url: ApiRoutes.review(productId),
      body: ({ text }) => ({ text }),
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
    invalidateQueryKeys: [
      ratingKeys.eligibility(productId),
      reviewKeys.product(productId),
      productKeys.detail(productId),
    ],
    onSuccess(response) {
      toast.success(response.message, { duration: 2_000 });
    },
    onError(error) {
      toast.error(error.message, { duration: 2_000 });
    },
  });

  const { mutateAsync } = mutation;
  const submitReview = useCallback(
    (text: string) => submitReviewSingleFlight(activeRequest, () => mutateAsync({ text })),
    [mutateAsync],
  );

  return { ...mutation, submitReview };
}
