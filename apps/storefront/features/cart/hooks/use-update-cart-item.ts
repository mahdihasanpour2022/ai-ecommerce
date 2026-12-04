'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import type { CartResponse, UpdateCartItemInput } from '@/features/cart/interfaces/cart';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';

// تعداد مطلق ردیف مشخص‌شده را بدون ارسال شناسه در بدنه جایگزین می‌کند.
export function useUpdateCartItem(itemId: string) {
  return useRQSender<CartResponse, UpdateCartItemInput>({
    request: {
      method: 'patch',
      url: ApiRoutes.cartItem(itemId),
      body: ({ quantity }) => ({ quantity }),
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
  });
}
