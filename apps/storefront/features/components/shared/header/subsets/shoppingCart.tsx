'use client';

import { UiButton, UiImage, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { showGuestShopCartModal } from '@/features/products/product/components/modals/shopCart/guest-shop-cart-modal-controller';
import { useGetCartIndicator } from '@/features/shared/hooks/use-get-cart-indicator';
import Cart from '@/public/assets/header/cart.webp';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const ShoppingCart = () => {
  const { push } = useRouter();
  const authStatus = useCustomerAuthStore((state) => state.status);
  // شمارندهٔ سبک سبد را فقط پس از تأیید هویت مشتری دریافت می‌کند.
  const indicator = useGetCartIndicator(authStatus === 'authenticated');
  const totalQuantity = indicator.data?.singleResult.totalQuantity ?? 0;

  const cartPending =
    authStatus === 'loading' || (authStatus === 'authenticated' && indicator.isPending);

  let accessibleLabel = `سبد خرید، ${totalQuantity} کالا`;

  if (cartPending) {
    accessibleLabel = 'در حال بررسی سبد خرید';
  } else if (authStatus === 'anonymous') {
    accessibleLabel = 'سبد خرید، برای مشاهده وارد حساب کاربری شوید';
  } else if (authStatus === 'unavailable') {
    accessibleLabel = 'سبد خرید، سرویس حساب کاربری در دسترس نیست';
  }

  // کلیک سبد را بر اساس وضعیت قطعی احراز هویت و پاسخ شمارنده به مسیر امن مناسب می‌فرستد.
  const cartHandler = () => {
    if (authStatus === 'anonymous') {
      showGuestShopCartModal(AppRoutes.checkoutCart);
      return;
    }
    if (authStatus === 'unavailable') {
      toast.error('سرویس حساب کاربری موقتاً در دسترس نیست');
      return;
    }
    if (authStatus !== 'authenticated' || indicator.isPending) return;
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
      type="button"
      size="medium"
      variant="style_4"
      aria-label={accessibleLabel}
      aria-busy={cartPending || undefined}
      className="relative inline-flex size-8 h-fit! w-fit! shrink-0 items-center justify-center rounded-xl p-1!"
      disabled={cartPending}
      onClick={cartHandler}
    >
      <UiImage
        alt=""
        src={Cart}
        width={350}
        height={350}
        className="size-11! rounded-xl sm:size-11"
      />
      {totalQuantity > 0 ? (
        <UiSpan
          variant="style_17"
          aria-hidden="true"
          className="absolute -top-1 -left-2 h-5 min-w-fit px-1.5"
        >
          {totalQuantity}
        </UiSpan>
      ) : null}
    </UiButton>
  );
};

export default ShoppingCart;
