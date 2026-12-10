'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { checkoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import type { CartResponse } from '@/features/shared/interfaces/cart';
import { reconcileCartCaches } from '@/features/shared/queries/cart-query';
import { useRQDeleter } from '@/hooks/rq_hooks/use-rq-deleter';
import { useQueryClient } from '@tanstack/react-query';

// پاک‌سازی کامل سبد را بدون بدنه و از مسیر محافظت‌شدهٔ BFF انجام می‌دهد.
export function useClearCart() {
  const queryClient = useQueryClient();
  return useRQDeleter<CartResponse, void>({
    request: {
      method: 'delete',
      url: ApiRoutes.cartItems,
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
    onSuccess(response) {
      // پاک‌سازی موفق سبد، تمام وضعیت مراحل بعدی Checkout را نامعتبر می‌کند.
      checkoutStore.getState().invalidateAfterCartChange();
      reconcileCartCaches(queryClient, response);
    },
  });
}
