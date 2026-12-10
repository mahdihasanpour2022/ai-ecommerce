'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { checkoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import type { CartResponse, UpdateCartItemInput } from '@/features/shared/interfaces/cart';
import { reconcileCartCaches } from '@/features/shared/queries/cart-query';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import { useQueryClient } from '@tanstack/react-query';

// تعداد مطلق ردیف مشخص‌شده را بدون ارسال شناسه در بدنه جایگزین می‌کند.
export function useUpdateCartItem(itemId: string) {
  const queryClient = useQueryClient();
  return useRQSender<CartResponse, UpdateCartItemInput>({
    request: {
      method: 'patch',
      url: ApiRoutes.cartItem(itemId),
      body: ({ quantity }) => ({ quantity }),
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
    onSuccess(response) {
      // تغییر موفق تعداد، تأیید و انتخاب‌های وابسته به نسخه قبلی سبد را پاک می‌کند.
      checkoutStore.getState().invalidateAfterCartChange();
      reconcileCartCaches(queryClient, response);
    },
  });
}
