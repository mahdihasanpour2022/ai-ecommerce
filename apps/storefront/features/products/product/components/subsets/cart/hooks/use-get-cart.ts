'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import type { CartResponse } from '@/features/shared/interfaces/cart';
import { cartKeys } from '@/features/shared/queries/cart-query';
import { useRQFetcher } from '@/hooks/rq_hooks/use-rq-fetcher';

// سبد کامل مشتری را فقط از مسیر احرازشدهٔ BFF دریافت می‌کند.
export function useGetCart(enabled = true) {
  return useRQFetcher<CartResponse>({
    queryKey: cartKeys.full,
    url: ApiRoutes.cart,
    enabled,
    paginate: false,
    retry: false,
    axiosConfig: {
      customerAuth: { refreshEligible: true },
    },
  });
}
