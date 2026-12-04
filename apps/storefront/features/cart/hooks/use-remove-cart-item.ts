'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import type { CartResponse } from '@/features/cart/interfaces/cart';
import { useRQDeleter } from '@/hooks/rq_hooks/use-rq-deleter';

// حذف یک ردیف را بدون بدنه و با سیاست امنیتی نشست مشتری اجرا می‌کند.
export function useRemoveCartItem(itemId: string) {
  return useRQDeleter<CartResponse, void>({
    request: {
      method: 'delete',
      url: ApiRoutes.cartItem(itemId),
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
  });
}
