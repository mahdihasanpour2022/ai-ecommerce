'use client';

import { UiImage } from '@/components/shared/ui';
import { useGetCartIndicator } from '@/features/cart/hooks/use-get-cart-indicator';
import { useCustomerAuth } from '@/features/customer-auth/auth-provider';
import Cart from '@/public/assets/header/cart.webp';
import Link from 'next/link';

const ShoppingCart = () => {
  const { status: authStatus } = useCustomerAuth();
  // شمارندهٔ سبک سبد را فقط پس از تأیید هویت مشتری دریافت می‌کند.
  const indicator = useGetCartIndicator(authStatus === 'authenticated');
  const totalQuantity = indicator.data?.singleResult.totalQuantity ?? 0;

  return (
    <Link
      href="/checkout/cart"
      aria-label={`سبد خرید، ${totalQuantity} کالا`}
      className="focus-visible:outline-brand relative inline-flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-foreground/10 focus-visible:outline-3 focus-visible:outline-offset-2 sm:size-12"
    >
      <UiImage
        alt=""
        src={Cart}
        width={350}
        height={350}
        className="size-8 rounded-xl sm:size-10"
      />
      {totalQuantity > 0 ? (
        <span
          aria-hidden="true"
          className="border-nice-red text-nice-red absolute top-0 right-0 inline-flex h-5 min-w-5 items-center justify-center rounded-full border bg-white px-1 text-xs leading-none"
        >
          {totalQuantity}
        </span>
      ) : null}
    </Link>
  );
};

export default ShoppingCart;
