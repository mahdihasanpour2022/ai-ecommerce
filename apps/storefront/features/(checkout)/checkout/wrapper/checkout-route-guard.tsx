'use client';

import { UiLoading } from '@/components/shared';
import { AppRoutes } from '@/constants/appRoues';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { getCheckoutRouteRedirect } from '@/features/(checkout)/checkout/utils/get-checkout-route-redirect';
import { deliverySlots } from '@/features/(checkout)/shipping/constants/delivery-slots';
import { createDeliveryDays } from '@/features/(checkout)/shipping/utils/create-delivery-days';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { useGetCart } from '@/features/shared/hooks/use-get-cart';
import { useGetCartIndicator } from '@/features/shared/hooks/use-get-cart-indicator';
import { useGetCustomerAddresses } from '@/features/shared/hooks/use-get-customer-addresses';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface Props {
  readonly children: ReactNode;
}

const CHECKOUT_REDIRECT_TOAST_ID = 'checkout-route-prerequisites';

// دسترسی مستقیم به مراحل Checkout را پس از دریافت منابع معتبر و فقط برای بهبود UX کنترل می‌کند.
export const CheckoutRouteGuard = ({ children }: Props) => {
  const pathname = usePathname();
  const { replace } = useRouter();
  const authStatus = useCustomerAuthStore((state) => state.status);
  const isGuardedRoute =
    pathname === AppRoutes.checkoutShipping || pathname === AppRoutes.checkoutReview;
  const needsAddresses = pathname === AppRoutes.checkoutReview;
  const isAuthenticated = authStatus === 'authenticated';
  const indicator = useGetCartIndicator(isAuthenticated);
  const cartQuery = useGetCart(isGuardedRoute && isAuthenticated, false);
  const addressesQuery = useGetCustomerAddresses(false, needsAddresses && isAuthenticated);
  const reviewedCartUpdatedAt = useCheckoutStore((state) => state.reviewedCartUpdatedAt);
  const shippingAddressId = useCheckoutStore((state) => state.shippingAddressId);
  const deliveryDate = useCheckoutStore((state) => state.deliveryDate);
  const deliverySlotId = useCheckoutStore((state) => state.deliverySlotId);
  const redirectStarted = useRef(false);
  const cart = cartQuery.data?.singleResult;
  const addresses = addressesQuery.data?.result ?? [];
  const totalQuantity = indicator.data?.singleResult.totalQuantity ?? 0;
  const isCheckingIndicator =
    authStatus === 'loading' ||
    (isAuthenticated && indicator.isPending && indicator.data === undefined);
  const hasEmptyCart =
    isAuthenticated && indicator.isSuccess && !indicator.isFetching && totalQuantity === 0;
  const isCheckingRoute =
    isAuthenticated &&
    isGuardedRoute &&
    ((cartQuery.isPending && cartQuery.data === undefined) ||
      (needsAddresses &&
        addressesQuery.isPending &&
        addressesQuery.data === undefined));
  const isChecking = isCheckingIndicator || isCheckingRoute;
  let redirectTo: string | null = null;

  if (hasEmptyCart) {
    redirectTo = AppRoutes.home;
  } else if (!isChecking) {
    if (isGuardedRoute && cartQuery.isError) {
      redirectTo = AppRoutes.checkoutCart;
    } else if (needsAddresses && addressesQuery.isError) {
      redirectTo = AppRoutes.checkoutShipping;
    } else {
      redirectTo = getCheckoutRouteRedirect({
        pathname,
        cartExists: Boolean(cart),
        isCheckoutEligible: cart?.isCheckoutEligible ?? false,
        cartUpdatedAt: cart?.updatedAt ?? null,
        reviewedCartUpdatedAt,
        shippingAddressId,
        currentAddressIds: addresses.map((address) => address.id),
        deliveryDate,
        validDeliveryDates: createDeliveryDays(new Date()).map((day) => day.date),
        deliverySlotId,
        validDeliverySlotIds: deliverySlots.map((slot) => slot.id),
      });
    }
  }

  // پیام ثابت و شناسه مشترک از تکرار اعلان در بازاجرای Effect جلوگیری می‌کند.
  useEffect(() => {
    if (!redirectTo) {
      redirectStarted.current = false;
      return;
    }
    if (redirectStarted.current) return;

    redirectStarted.current = true;
    toast.warning(
      redirectTo === AppRoutes.home
        ? 'سبد خرید شما خالیست'
        : 'برای ادامه، ابتدا مرحله‌های قبلی تسویه‌حساب را کامل کنید.',
      {
        id: CHECKOUT_REDIRECT_TOAST_ID,
      },
    );
    replace(redirectTo);
  }, [redirectTo, replace]);

  if (isChecking) {
    return <UiLoading fullscreen />;
  }

  if (redirectTo) {
    return (
      <p role="status" aria-live="polite" className="sr-only">
        {redirectTo === AppRoutes.home
          ? 'در حال انتقال به صفحه اصلی'
          : redirectTo
            ? 'در حال انتقال به آخرین مرحله معتبر'
            : 'در حال بررسی مراحل تسویه‌حساب'}
      </p>
    );
  }

  return <>{children}</>;
};
