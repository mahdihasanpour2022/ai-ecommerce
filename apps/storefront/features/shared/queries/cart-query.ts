import type { CartIndicatorResponse, CartResponse } from '@/features/shared/interfaces/cart';
import type { QueryClient } from '@tanstack/react-query';

const cartRootKey = ['cart'] as const;

// دادهٔ کامل سبد و نشانگر سبک هدر را در شاخه‌های مستقل cache نگه می‌دارد تا جایگزین یکدیگر نشوند.
export const cartKeys = {
  all: cartRootKey,
  full: [...cartRootKey, 'full'] as const,
  indicator: [...cartRootKey, 'indicator'] as const,
};

// پاسخ معتبر mutation را بدون درخواست دوباره، در کش کامل سبد و نشانگر هدر همگام می‌کند.
export function reconcileCartCaches(queryClient: QueryClient, response: CartResponse): void {
  queryClient.setQueryData<CartResponse>(cartKeys.full, response);
  queryClient.setQueryData<CartIndicatorResponse>(cartKeys.indicator, {
    ...response,
    singleResult: { totalQuantity: response.singleResult.totalQuantity },
  });
}
