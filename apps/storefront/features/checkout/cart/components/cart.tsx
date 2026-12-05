'use client';

import { Skeleton } from '@/components/shared';
import { UiHeading, UiSpan } from '@/components/shared/ui';
import { useGetCart } from '@/features/checkout/cart/hooks/use-get-cart';
import { CartList } from './subsets/cartList';
import { CartPaymentDetails } from './subsets/cartPaymentDetails';

export const Cart = () => {
  const { data, error, isError, isLoading } = useGetCart();

  if (isLoading) {
    return (
      <section className="mx-auto w-full max-w-7xl px-6 pt-16 pb-5 sm:px-12 sm:pt-8 lg:px-24 2xl:px-36">
        <div className="grid gap-5 lg:grid-cols-3 lg:items-start" role="status" aria-live="polite">
          <Skeleton className="col-span-1 h-48" />
          <Skeleton className="col-span-2 h-48" />
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <div className="h-full p-6 text-center" role="alert">
        <UiHeading className="whitespace-normal" variant="style_1">
          دریافت سبد خرید ناموفق بود
        </UiHeading>
        <UiSpan variant="style_2" className="text-muted mt-2 text-sm">
          {error.message}
        </UiSpan>
      </div>
    );
  }

  const cart = data?.singleResult;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="border-border bg-surface rounded-xl border p-8 text-center sm:p-12">
        <UiHeading className="whitespace-normal" variant="style_1">
          سبد خرید شما خالی است
        </UiHeading>
        <UiSpan variant="style_2" className="">
          محصولات مورد علاقه‌تان را به سبد خرید اضافه کنید.
        </UiSpan>
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-6 pt-16 pb-5 sm:px-12 sm:pt-8 lg:px-24 2xl:px-36">
      <div className="relative grid gap-5 lg:grid-cols-3 lg:items-start">
        <CartList cart={cart} />
        <CartPaymentDetails cart={cart} />
      </div>
    </section>
  );
};
