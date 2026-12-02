'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { reviewKeys } from '@/features/products/product/hooks/use-review';
import { productKeys } from '@/features/products/product/queries/product-query';
import { useRQFetcher } from '@/hooks/rq_hooks/use-rq-fetcher';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { toast } from 'sonner';
import type {
  RatingEligibilityResponse,
  RatingMutationResponse,
  SubmitRatingVariables,
} from '@/features/products/product/components/subsets/productRateComments/rating';
import {
  completeRatingFailure,
  completeRatingSuccess,
  ratingKeys,
} from '@/features/products/product/components/subsets/productRateComments/rating';

// صلاحیت شخصی امتیاز و دیدگاه را فقط برای نشست احرازشده و جدا از cache عمومی محصول می‌خواند.
export function useRatingEligibility(productId: string, enabled: boolean) {
  return useRQFetcher<RatingEligibilityResponse>({
    queryKey: ratingKeys.eligibility(productId),
    url: ApiRoutes.ratingEligibility(productId),
    enabled,
    paginate: false,
    axiosConfig: {
      customerAuth: { refreshEligible: true },
    },
  });
}

// ارسال هر محصول را تک‌پرواز نگه می‌دارد و پس از موفقیت cache شخصی و جزئیات عمومی را همگام می‌کند.
export function useSubmitRating(productId: string) {
  const queryClient = useQueryClient();
  const activeRequest = useRef<Promise<RatingMutationResponse> | null>(null);
  const mutation = useRQSender<RatingMutationResponse, SubmitRatingVariables>({
    mutationKey: [...ratingKeys.all, 'submit', productId],
    request: {
      method: 'put',
      url: ApiRoutes.rating(productId),
      body: ({ score }) => ({ score }),
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
    async onSuccess(response) {
      await completeRatingSuccess(
        () => {
          queryClient.setQueryData<RatingEligibilityResponse>(
            ratingKeys.eligibility(productId),
            (current) =>
              current
                ? {
                    ...current,
                    singleResult: {
                      ...current.singleResult,
                      canRate: true,
                      myRate: response.singleResult.score,
                    },
                  }
                : current,
          );
        },
        () =>
          Promise.all([
            queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) }),
            queryClient.invalidateQueries({ queryKey: reviewKeys.product(productId) }),
          ]),
        () => toast.success('امتیاز شما ثبت شد', { duration: 2_000 }),
      );
    },
    onError(error) {
      completeRatingFailure(error, (message) => toast.error(message, { duration: 2_000 }));
    },
  });

  const { mutateAsync } = mutation;
  const submitRating = useCallback(
    (score: number) => {
      if (activeRequest.current) return activeRequest.current;
      const request = mutateAsync({ score }).finally(() => {
        if (activeRequest.current === request) activeRequest.current = null;
      });
      activeRequest.current = request;
      return request;
    },
    [mutateAsync],
  );

  return { ...mutation, submitRating };
}
