'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { checkoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import type { AddCartItemInput, CartResponse } from '@/features/shared/interfaces/cart';
import { reconcileCartCaches } from '@/features/shared/queries/cart-query';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import { useQueryClient } from '@tanstack/react-query';

// افزودن و افزایش تعداد Variant را با CSRF نشست مشتری به مسیر مشترک mutation می‌سپارد.
export function useAddCartItem() {
  const queryClient = useQueryClient();
  return useRQSender<CartResponse, AddCartItemInput>({
    request: {
      method: 'post',
      url: ApiRoutes.cartItems,
      body: ({ variantId, quantity }) => ({ variantId, quantity }),
      axiosConfig: {
        customerAuth: { csrf: true, refreshEligible: true },
      },
    },
    onSuccess(response) {
      // تغییر موفق سبد، تأیید و انتخاب‌های وابسته به نسخه قبلی را نامعتبر می‌کند.
      checkoutStore.getState().invalidateAfterCartChange();
      reconcileCartCaches(queryClient, response);
    },
  });
}
