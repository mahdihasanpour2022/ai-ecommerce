'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { CartResponse } from '@/features/shared/interfaces/cart';

import { cartKeys } from '@/features/shared/queries/cart-query';
import { useRQFetcher } from '@/hooks/rq_hooks/use-rq-fetcher';
import { useEffect } from 'react';
import { toast } from 'sonner';

// سبد کامل مشتری را فقط از مسیر احرازشدهٔ BFF دریافت می‌کند.
export function useGetCart(
  enabled = true,
  notifyOnError = true,
  alwaysRefetchOnMount = false,
) {
  const response = useRQFetcher<CartResponse>({
    queryKey: cartKeys.full,
    url: ApiRoutes.cart,
    enabled,
    paginate: false,
    retry: false,
    // صفحه مرور باید مستقل از بازه freshness عمومی، یک پاسخ تازه از Backend بگیرد.
    ...(alwaysRefetchOnMount ? { refetchOnMount: 'always' as const } : {}),
    axiosConfig: {
      customerAuth: { refreshEligible: true },
    },
  });

  const { error, isError } = response;
  useEffect(() => {
    if (notifyOnError && error && isError) {
      toast.error(error.message);
    }
  }, [error, isError, notifyOnError]);

  return response;
}
