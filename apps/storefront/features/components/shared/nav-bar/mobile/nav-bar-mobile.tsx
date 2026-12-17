'use client';

import { UiButton, UiImage, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { showGuestShopCartModal } from '@/features/products/product/components/modals/shopCart/guest-shop-cart-modal-controller';
import { useGetCartIndicator } from '@/features/shared/hooks/use-get-cart-indicator';
import categories from '@/public/assets/header/mobile/categories-icon.webp';
import products from '@/public/assets/header/mobile/products-icon.webp';
import shoppingCart from '@/public/assets/header/mobile/shopping-cart-icon.webp';
import user from '@/public/assets/header/mobile/user-icon.webp';
import { StaticImageData } from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface HeaderIcon {
  alt: string;
  src: StaticImageData;
  action: () => void;
}

export const NavBarMobile = () => {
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

  const mobileHeaderIcons: HeaderIcon[] = [
    { src: products, alt: 'products-icon', action: () => push(AppRoutes.products) },
    { src: categories, alt: 'categories-icon', action: () => push(AppRoutes.categories) },
    { src: shoppingCart, alt: 'shoppingCart-icon', action: () => cartHandler() },
    { src: user, alt: 'user-icon', action: () => push(AppRoutes.profile) },
  ];

  return (
    <header className="fixed! bottom-0 left-0 z-40 h-auto w-full px-6 pb-6 sm:hidden!">
      <div className="border-border/50 flex h-12 w-full items-center justify-between gap-1 rounded-full border bg-white px-12 py-2 shadow-sm">
        {mobileHeaderIcons.map((icon) => (
          <UiButton
            key={icon.alt}
            size="icon"
            onClick={icon.action}
            variant="style_11"
            className="relative h-fit w-fit"
            aria-label={accessibleLabel}
          >
            <UiImage
              alt={icon.alt}
              src={icon.src}
              width={250}
              height={250}
              className="h-7 w-7"
              variant="style_2"
            />
            {icon.alt === 'shoppingCart-icon' && totalQuantity && totalQuantity > 0 && (
              <UiSpan
                variant="style_1"
                className="bg-nice-red text-2xs absolute -top-0.5 -left-2 flex h-4! max-w-5! min-w-4! items-center justify-center rounded-full pt-1.5 text-white"
              >
                {totalQuantity}
              </UiSpan>
            )}
          </UiButton>
        ))}
      </div>
    </header>
  );
};
