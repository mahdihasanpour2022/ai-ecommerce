'use client';

import type { ApiResponse } from '@/app/http/api-response';
import { ApiRoutes } from '@/constants/apiRoues';
import { ratingKeys } from '@/features/products/product/components/subsets/productRateComments/rating';
import { useRQSender } from '@/hooks/rq_hooks/useRQSender';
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

// ارسال دیدگاه را تک‌پرواز نگه می‌دارد و فقط وضعیت شخصی صلاحیت و دیدگاه فعلی را تازه می‌کند.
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
    invalidateQueryKeys: [ratingKeys.eligibility(productId)],
    onSuccess(response) {
      toast.success(response.message, { duration: 2_000 });
    },
    onError(error) {
      toast.error(error.message, { duration: 2_000 });
    },
  });

  const { mutateAsync } = mutation;
  const submitReview = useCallback(
    (text: string) => {
      if (activeRequest.current) return activeRequest.current;
      const request = mutateAsync({ text }).finally(() => {
        if (activeRequest.current === request) activeRequest.current = null;
      });
      activeRequest.current = request;
      return request;
    },
    [mutateAsync],
  );

  return { ...mutation, submitReview };
}
