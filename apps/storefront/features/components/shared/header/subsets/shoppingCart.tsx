'use client';

import { UiImage, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { useGetCartIndicator } from '@/features/products/product/components/subsets/cart/hooks/use-get-cart-indicator';
import Cart from '@/public/assets/header/cart.webp';
import Link from 'next/link';

const ShoppingCart = () => {
  const authStatus = useCustomerAuthStore((state) => state.status);
  // شمارندهٔ سبک سبد را فقط پس از تأیید هویت مشتری دریافت می‌کند.
  const indicator = useGetCartIndicator(authStatus === 'authenticated');
  const totalQuantity = indicator.data?.singleResult.totalQuantity ?? 0;

  return (
    <Link
      href={AppRoutes.checkoutCart}
      aria-label={`سبد خرید، ${totalQuantity} کالا`}
      className="focus-visible:outline-brand hover:bg-foreground/10 relative inline-flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 sm:size-12"
    >
      <UiImage
        alt=""
        src={Cart}
        width={350}
        height={350}
        className="size-8 rounded-xl sm:size-10"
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
    </Link>
  );
};

export default ShoppingCart;
