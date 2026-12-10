'use client';

import { AppRoutes } from '@/constants/appRoues';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { useGetCartIndicator } from '@/features/shared/hooks/use-get-cart-indicator';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface Props {
  readonly children: ReactNode;
}

export const CheckoutCartGuard = ({ children }: Props) => {
  const { replace } = useRouter();
  const authStatus = useCustomerAuthStore((state) => state.status);
  const indicator = useGetCartIndicator(authStatus === 'authenticated');
  const totalQuantity = indicator.data?.singleResult.totalQuantity ?? 0;
  const redirectStarted = useRef(false);
  const isCheckingCart =
    authStatus === 'loading' ||
    (authStatus === 'authenticated' && indicator.isPending);
    
  const shouldRedirect =
    authStatus === 'authenticated' &&
    indicator.isSuccess &&
    !indicator.isFetching &&
    totalQuantity === 0;

  // هدایت را فقط پس از پاسخ قطعی سبد و یک‌بار خارج از render انجام می‌دهد.
  useEffect(() => {
    if (!shouldRedirect || redirectStarted.current) return;
    redirectStarted.current = true;
    toast.warning('سبد خرید شما خالیست');
    replace(AppRoutes.home);
  }, [replace, shouldRedirect]);

  if (isCheckingCart || shouldRedirect) {
    return (
      <p role="status" aria-live="polite" className="sr-only">
        {shouldRedirect ? 'در حال انتقال به صفحه اصلی' : 'در حال بررسی سبد خرید'}
      </p>
    );
  }

  return <>{children}</>;
};
