'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import type { CartResponse } from '@/features/cart/interfaces/cart';
import { useRQDeleter } from '@/hooks/rq_hooks/use-rq-deleter';

// پاک‌سازی کامل سبد را بدون بدنه و از مسیر محافظت‌شدهٔ BFF انجام می‌دهد.
export function useClearCart() {
  return useRQDeleter<CartResponse, void>({
    request: {
      method: 'delete',
      url: ApiRoutes.cartItems,
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
  });
}
