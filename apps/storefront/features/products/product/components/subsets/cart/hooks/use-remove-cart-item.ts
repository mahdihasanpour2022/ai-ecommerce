'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import type { CartResponse } from '@/features/shared/interfaces/cart';
import { reconcileCartCaches } from '@/features/shared/queries/cart-query';
import { useRQDeleter } from '@/hooks/rq_hooks/use-rq-deleter';
import { useQueryClient } from '@tanstack/react-query';

// حذف یک ردیف را بدون بدنه و با سیاست امنیتی نشست مشتری اجرا می‌کند.
export function useRemoveCartItem(itemId: string) {
  const queryClient = useQueryClient();
  return useRQDeleter<CartResponse, void>({
    request: {
      method: 'delete',
      url: ApiRoutes.cartItem(itemId),
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
    onSuccess(response) {
      reconcileCartCaches(queryClient, response);
    },
  });
}
