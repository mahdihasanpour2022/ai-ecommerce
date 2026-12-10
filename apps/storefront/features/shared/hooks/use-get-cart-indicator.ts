'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import type { CartIndicatorResponse } from '@/features/shared/interfaces/cart';
import { cartKeys } from '@/features/shared/queries/cart-query';
import { useRQFetcher } from '@/hooks/rq_hooks/use-rq-fetcher';

// نشانگر سبک سبد را مستقل از دادهٔ کامل و فقط در وضعیت مجاز دریافت می‌کند.
export function useGetCartIndicator(enabled = true) {
  return useRQFetcher<CartIndicatorResponse>({
    queryKey: cartKeys.indicator,
    url: ApiRoutes.cartIndicator,
    enabled,
    paginate: false,
    retry: false,
    axiosConfig: {
      customerAuth: { refreshEligible: true },
    },
  });
}
