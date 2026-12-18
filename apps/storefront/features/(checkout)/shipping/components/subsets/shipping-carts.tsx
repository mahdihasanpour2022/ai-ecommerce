import { Skeleton } from '@/components/shared';
import { UiButton, UiHeading, UiSpan } from '@/components/shared/ui';
import { useGetCart } from '@/features/shared/hooks/use-get-cart';
import { ShippingCart } from './shipping-cart';

export const ShippingCarts = () => {
  const { data, isError, isLoading, refetch } = useGetCart();

  if (isLoading) {
    return (
      <section
        className="border-border mx-auto flex w-full max-w-7xl flex-col items-start justify-start gap-4 rounded-xl border p-4"
        role="status"
        aria-live="polite"
      >
        <Skeleton className="col-span-1 h-32" />
        <Skeleton className="col-span-2 h-32" />
      </section>
    );
  }

  if (isError) {
    return (
      <div
        className="border-border flex h-full flex-col items-center justify-center gap-4 rounded-xl border p-6 text-center"
        role="alert"
      >
        <UiSpan variant="style_2" className="text-muted mt-2 text-sm">
          دریافت سبد خرید ناموفق بود
        </UiSpan>
        <UiButton
          variant="style_6"
          className="rounded-xl border"
          size="small"
          type="button"
          onClick={() => refetch()}
        >
          تلاش مجدد
        </UiButton>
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
    <section className="flex items-start justify-start gap-4 overflow-x-auto py-6 pr-4 scrollbar-gray">
      {cart.items.map((item, index) => (
        <ShippingCart
          key={item.cartItemId}
          item={item}
          index={index}
          itemCount={cart.items.length - 1}
        />
      ))}
    </section>
  );
};
