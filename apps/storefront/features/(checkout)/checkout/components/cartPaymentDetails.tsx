'use client';

import { Skeleton } from '@/components/shared';
import { UiButton, UiHeading, UiP, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { deliverySlots } from '@/features/(checkout)/shopping/constants/delivery-slots';
import { createDeliveryDays } from '@/features/(checkout)/shopping/utils/create-delivery-days';
import { getShippingCheckoutBlocker } from '@/features/(checkout)/shopping/utils/get-shipping-checkout-blocker';
import { ProductCurrency } from '@/features/components/shared';
import { useGetCustomerAddresses } from '@/features/shared/hooks/use-get-customer-addresses';
import { useGetCart } from '@/features/shared/hooks/use-get-cart';
import type { CartResult } from '@/features/shared/interfaces/cart';
import { numberFormatter } from '@/utils/numberFormatter';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

interface ShoppingCheckoutActionProps {
  readonly cart: CartResult | undefined;
  readonly cartLoading: boolean;
  readonly cartFailed: boolean;
}

// وضعیت Cart، آدرس و زمان تحویل را از منابع معتبر جمع می‌کند و اقدام مرحله ارسال را می‌سازد.
const ShoppingCheckoutAction = ({
  cart,
  cartLoading,
  cartFailed,
}: ShoppingCheckoutActionProps) => {
  const { push } = useRouter();
  const addressesQuery = useGetCustomerAddresses(false);
  const reviewedCartUpdatedAt = useCheckoutStore((state) => state.reviewedCartUpdatedAt);
  const shippingAddressId = useCheckoutStore((state) => state.shippingAddressId);
  const deliveryDate = useCheckoutStore((state) => state.deliveryDate);
  const deliverySlotId = useCheckoutStore((state) => state.deliverySlotId);
  const navigationStarted = useRef(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const addresses = addressesQuery.data?.result ?? [];

  const blocker = getShippingCheckoutBlocker({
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
    queriesLoading: cartLoading || addressesQuery.isPending || addressesQuery.isFetching,
    queriesFailed: cartFailed || addressesQuery.isError,
  });

  // اعتبارسنجی نهایی و قفل همزمانی پیش از ورود به مرحله مرور سفارش دوباره اعمال می‌شود.
  const reviewOrder = () => {
    if (blocker || navigationStarted.current) return;

    navigationStarted.current = true;
    setIsNavigating(true);
    try {
      push(AppRoutes.checkoutReview);
    } catch (error) {
      navigationStarted.current = false;
      setIsNavigating(false);
      throw error;
    }
  };

  return (
    <div className="mt-6">
      <UiButton
        size="medium"
        variant="style_5"
        className="w-full!"
        disabled={blocker !== null}
        loading={isNavigating}
        aria-label="تأیید آدرس و زمان تحویل"
        aria-describedby={blocker ? 'shipping-checkout-blocker' : undefined}
        onClick={reviewOrder}
      >
        تأیید آدرس و زمان تحویل
      </UiButton>
      {blocker ? (
        <UiP
          id="shipping-checkout-blocker"
          className="text-nice-red! pt-4 text-xs font-bold!"
          variant="style_7"
          role={cartFailed || addressesQuery.isError ? 'alert' : 'status'}
        >
          {blocker}
        </UiP>
      ) : null}
    </div>
  );
};

export const CartPaymentDetails = () => {
  const { push } = useRouter();
  const pathname = usePathname();
  const markCartReviewed = useCheckoutStore((state) => state.markCartReviewed);
  const { data, isSuccess, isError, isPending, isFetching } = useGetCart();
  const cart = data?.singleResult;

  // نسخه فعلی سبد را فقط با اقدام صریح کاربر و پیش از ورود به مرحله ارسال تأیید می‌کند.
  const shoppingHandler = () => {
    if (!cart?.isCheckoutEligible) return;

    if (pathname === AppRoutes.checkoutCart) {
      markCartReviewed(cart.updatedAt);
      push(AppRoutes.checkoutShopping);
      return;
    }
  };

  return (
    <aside
      className="border-border bg-surface sticky! top-4 col-span-1 h-fit min-w-80! rounded-xl border p-5 sm:p-6"
      aria-label="خلاصه سبد خرید"
    >
      <UiHeading type="h2" className="border-nice-red w-fit border-b-2 pb-2 text-base">
        جزئیات پرداخت
      </UiHeading>

      {isPending && (
        <div
          className="mx-auto flex w-full flex-col items-center justify-start gap-4 p-1 pt-8"
          role="status"
          aria-live="polite"
        >
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )}

      {isError && (
        <div className="h-full p-6 text-center" role="alert">
          <UiSpan variant="style_2" className="text-muted mt-2 text-sm">
            دریافت سبد خرید ناموفق بود
          </UiSpan>
        </div>
      )}

      {isSuccess && cart && (
        <div className="">
          <ul className="space-y-4 pt-8 text-sm">
            <li className="flex items-center justify-between gap-4">
              <UiP variant="style_1" className="flex items-center justify-start gap-2">
                <UiSpan className="text-muted" variant="style_8">
                  {`مجموع قیمت کالاها`}
                </UiSpan>
                <UiSpan className="text-muted" variant="style_6">
                  {`(${numberFormatter.format(cart.totalQuantity)} کالا) `}
                </UiSpan>
              </UiP>
              <div className="flex items-center justify-end gap-1">
                <UiSpan variant="style_15" className="text-foreground/70 font-bold">
                  {numberFormatter.format(cart.originalItemsTotal)}
                </UiSpan>
                <ProductCurrency currency={cart.currency} className="opacity-60!" />
              </div>
            </li>
            <li className="bg-nice-green/10 flex items-center justify-between gap-4 rounded-sm px-1 py-2">
              <UiSpan className="text-nice-green" variant="style_8">
                سود شما از خرید
              </UiSpan>
              <div className="flex items-center justify-end gap-1">
                <UiSpan variant="style_15" className="text-nice-green font-bold">
                  {numberFormatter.format(cart.totalDiscount)}
                </UiSpan>
                <ProductCurrency currency={cart.currency} className="opacity-60!" />
              </div>
            </li>
            <li className="border-border flex items-center justify-between gap-4 border-t pt-4 font-bold">
              <UiSpan className="font-bold!" variant="style_8">
                مبلغ قابل پرداخت
              </UiSpan>
              <div className="flex items-center justify-end gap-1">
                <UiSpan variant="style_15" className="font-bold">
                  {numberFormatter.format(cart.payableItemsTotal)}
                </UiSpan>
                <ProductCurrency currency={cart.currency} className="opacity-90!" />
              </div>
            </li>
          </ul>
          {pathname === AppRoutes.checkoutCart ? (
            <UiButton
              size="medium"
              variant="style_5"
              className="mt-6 w-full!"
              disabled={!cart.isCheckoutEligible}
              aria-label="ثبت سفارش"
              onClick={shoppingHandler}
            >
              ثبت سفارش
            </UiButton>
          ) : null}
          {pathname === AppRoutes.checkoutCart && !cart.isCheckoutEligible ? (
            <UiP className="text-nice-red! animate-pulse pt-6 text-xs font-bold!" variant="style_7">
              برای ادامه، کالاهای ناموجود یا غیرفعال را از سبد حذف کنید.
            </UiP>
          ) : null}
        </div>
      )}
      {pathname === AppRoutes.checkoutShopping ? (
        <ShoppingCheckoutAction
          cart={cart}
          cartLoading={isPending || isFetching}
          cartFailed={isError}
        />
      ) : null}
    </aside>
  );
};
