'use client';

import { Seperator, Skeleton } from '@/components/shared';
import { UiButton, UiHeading, UiImage, UiLink, UiP, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { deliverySlots } from '@/features/(checkout)/shipping/constants/delivery-slots';
import { createDeliveryDays } from '@/features/(checkout)/shipping/utils/create-delivery-days';
import { ProductCurrency } from '@/features/components/shared';
import { useGetCart } from '@/features/shared/hooks/use-get-cart';
import { useGetCustomerAddresses } from '@/features/shared/hooks/use-get-customer-addresses';
import { numberFormatter } from '@/utils/numberFormatter';

// خلاصه نهایی را فقط از منابع معتبر سرور و شناسه‌های حداقلی انتخاب‌شده در جریان تسویه می‌سازد.
export const Review = () => {
  const cartQuery = useGetCart(true, false, true);
  const addressesQuery = useGetCustomerAddresses(false);
  const shippingAddressId = useCheckoutStore((state) => state.shippingAddressId);
  const deliveryDate = useCheckoutStore((state) => state.deliveryDate);
  const deliverySlotId = useCheckoutStore((state) => state.deliverySlotId);
  const cart = cartQuery.data?.singleResult;
  const selectedAddress = addressesQuery.data?.result.find(
    (address) => address.id === shippingAddressId,
  );
  const selectedDeliveryDay = deliveryDate
    ? createDeliveryDays(new Date()).find((day) => day.date === deliveryDate)
    : undefined;
  const selectedDeliverySlot = deliverySlots.find((slot) => slot.id === deliverySlotId);
  const isLoadingLatestData =
    !cartQuery.isFetchedAfterMount || cartQuery.isFetching || addressesQuery.isFetching;

  if (isLoadingLatestData) {
    return (
      <section
        className="border-border bg-surface grid gap-4 rounded-xl border p-4 sm:p-6"
        role="status"
        aria-live="polite"
        aria-label="در حال آماده‌سازی مرور سفارش"
      >
        <Skeleton className="h-12" />
        <Skeleton className="h-40" />
        <Skeleton className="h-32" />
      </section>
    );
  }

  if (cartQuery.isError || addressesQuery.isError) {
    return (
      <section
        className="border-border bg-surface flex flex-col items-center gap-4 rounded-xl border p-6 text-center"
        role="alert"
      >
        <UiHeading type="h1" variant="style_1" className="whitespace-normal">
          دریافت اطلاعات سفارش ناموفق بود
        </UiHeading>
        <UiP variant="style_7" className="text-foreground/60">
          {cartQuery.error?.message ?? addressesQuery.error?.message}
        </UiP>
        <UiButton
          type="button"
          size="medium"
          variant="style_10"
          onClick={() => {
            void Promise.all([cartQuery.refetch(), addressesQuery.refetch()]);
          }}
        >
          تلاش دوباره
        </UiButton>
      </section>
    );
  }

  if (!cart || !selectedAddress || !selectedDeliveryDay || !selectedDeliverySlot) {
    return (
      <UiP role="status" aria-live="polite" className="sr-only">
        در حال بررسی اطلاعات سفارش
      </UiP>
    );
  }

  return (
    <section className="border-border bg-surface rounded-xl border p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <UiHeading
            type="h1"
            variant="style_1"
            className="border-nice-red w-fit border-b-2 pb-2 whitespace-normal"
          >
            مرور نهایی سفارش
          </UiHeading>
          <UiP variant="style_1" className="text-foreground/60! mt-2">
            پیش از ثبت سفارش، اقلام و اطلاعات ارسال را بررسی کنید.
          </UiP>
        </div>
        <UiLink href={AppRoutes.checkoutCart} variant="style_1">
          ویرایش سبد خرید
        </UiLink>
      </header>

      <div className="border-border mt-6 border-t pt-6">
        <UiHeading type="h2" variant="style_1" className="text-base whitespace-normal">
          اقلام سفارش
        </UiHeading>
        <ul className="border-border mt-4 grid max-h-72 sm:max-h-52 grid-cols-1 gap-3 overflow-y-auto border-b p-2 xl:grid-cols-2">
          {cart.items.map((item) => (
            <li
              key={item.cartItemId}
              className="border-border flex min-w-0 xs:items-center gap-2 rounded-xl border p-3 flex-col xs:flex-row justify-start items-start"
            >
              {item.mainImage ? (
                <UiImage
                  src={item.mainImage.url}
                  alt={item.name}
                  width={item.mainImage.width}
                  height={item.mainImage.height}
                  unoptimized
                  variant="style_2"
                  className="size-24 shrink-0 rounded-xl object-contain"
                />
              ) : (
                <UiSpan className="bg-foreground/5 text-foreground/50 flex size-24 shrink-0 items-center justify-center rounded-xl text-xs">
                  بدون تصویر
                </UiSpan>
              )}
              <div className="min-w-0 flex-1">
                <UiHeading type="h3" variant="style_1" className="text-sm whitespace-normal">
                  {item.name}
                </UiHeading>
                {item.color || item.size ? (
                  <UiP variant="style_7" className="text-foreground/60 mt-2 text-xs">
                    {item.color ? `رنگ ${item.color}` : ''}
                    {item.color && item.size ? ' - ' : ''}
                    {item.size ? `سایز ${item.size}` : ''}
                  </UiP>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-1 text-sm">
                  <UiSpan>{numberFormatter.format(item.quantity)}</UiSpan>
                  <UiSpan>×</UiSpan>
                  <UiSpan>{numberFormatter.format(item.payableUnitPrice)}</UiSpan>
                  <UiSpan>=</UiSpan>
                  <UiSpan className="font-bold">
                    {numberFormatter.format(item.payableLineTotal)}
                  </UiSpan>
                  <ProductCurrency currency={item.currency} className="opacity-60!" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Seperator />

      <div className="grid grid-cols-1 gap-6">
        <article className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <UiHeading type="h2" variant="style_1" className="text-base whitespace-normal">
              آدرس ارسال
            </UiHeading>
            <UiLink href={AppRoutes.checkoutShipping} variant="style_1">
              تغییر آدرس
            </UiLink>
          </div>
          <div className="border-border mt-3 rounded-xl border px-3 py-2">
            <UiP className="font-bold!">{selectedAddress.title}</UiP>
            <UiP variant="style_1" className="text-foreground/40! leading-7!">
              {selectedAddress.fullAddress}
            </UiP>
          </div>
        </article>
        <Seperator className="my-0" />

        <article className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <UiHeading type="h2" variant="style_1" className="text-base whitespace-normal">
              زمان تحویل
            </UiHeading>
            <UiLink href={AppRoutes.checkoutShipping} variant="style_1">
              ویرایش زمان
            </UiLink>
          </div>
          <dl className="border-border mt-4 grid gap-3 rounded-xl border px-3 py-2 text-sm">
            <div className="flex flex-wrap items-center justify-start gap-3">
              <dt className="text-foreground/60">تاریخ ارسال</dt>
              <dd className="font-bold text-xs sm:text-sm">
                {selectedDeliveryDay.weekday}، {selectedDeliveryDay.formattedDate}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-start gap-3">
              <dt className="text-foreground/60">زمان ارسال</dt>
              <dd className="font-bold text-xs sm:text-sm">{selectedDeliverySlot.label}</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
};
