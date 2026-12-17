'use client';

import { UiButton, UiImage, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { showGuestShopCartModal } from '@/features/products/product/components/modals/shopCart/guest-shop-cart-modal-controller';
import { useGetCartIndicator } from '@/features/shared/hooks/use-get-cart-indicator';
import shoppingCart from '@/public/assets/header/mobile/shopping-cart-icon.webp';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export function MobileCartButton() {
  const { push } = useRouter();
  const authStatus = useCustomerAuthStore((state) => state.status);
  const isAuthenticated = authStatus === 'authenticated';
  const indicator = useGetCartIndicator(isAuthenticated);
  const cartPending = authStatus === 'loading' || (isAuthenticated && indicator.isPending);
  const totalQuantity =
    isAuthenticated && !indicator.isError ? (indicator.data?.singleResult.totalQuantity ?? 0) : 0;

  let accessibleLabel = `سبد خرید، ${totalQuantity} کالا`;
  if (cartPending) {
    accessibleLabel = 'در حال بررسی سبد خرید';
  } else if (authStatus === 'anonymous') {
    accessibleLabel = 'سبد خرید، برای مشاهده وارد حساب کاربری شوید';
  } else if (authStatus === 'unavailable') {
    accessibleLabel = 'سبد خرید، سرویس حساب کاربری در دسترس نیست';
  } else if (indicator.isError) {
    accessibleLabel = 'سبد خرید، دریافت اطلاعات ناموفق بود';
  }

  const handleCartClick = () => {
    if (authStatus === 'anonymous') {
      showGuestShopCartModal(AppRoutes.checkoutCart);
      return;
    }
    if (authStatus === 'unavailable') {
      toast.error('سرویس حساب کاربری موقتاً در دسترس نیست');
      return;
    }
    if (!isAuthenticated || cartPending) return;
    if (indicator.isError) {
      toast.error(indicator.error.message);
      return;
    }
    if (totalQuantity === 0) {
      toast.warning('سبد خرید شما خالیست');
      return;
    }
    push(AppRoutes.checkoutCart);
  };

  return (
    <UiButton
      size="icon"
      onClick={handleCartClick}
      variant="style_11"
      className="relative h-fit w-fit"
      aria-label={accessibleLabel}
      aria-disabled={cartPending || undefined}
    >
      <UiImage
        alt=""
        src={shoppingCart}
        width={28}
        height={28}
        className="h-7 w-7"
        variant="style_2"
      />
      {totalQuantity > 0 && (
        <UiSpan
          aria-hidden="true"
          variant="style_1"
          className="bg-nice-red text-2xs absolute -top-0.5 -left-2 flex h-4! max-w-5! min-w-4! items-center justify-center rounded-full pt-1.5 text-white"
        >
          {totalQuantity}
        </UiSpan>
      )}
    </UiButton>
  );
}
