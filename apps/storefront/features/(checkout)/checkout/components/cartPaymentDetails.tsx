'use client';

import { Skeleton } from '@/components/shared';
import { UiButton, UiHeading, UiP, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { ShippingCheckoutAction } from '@/features/(checkout)/shipping/components/shipping-checkout-action';
import { ProductCurrency } from '@/features/components/shared';
import { useGetCart } from '@/features/shared/hooks/use-get-cart';
import { numberFormatter } from '@/utils/numberFormatter';
import { usePathname, useRouter } from 'next/navigation';

export const CartPaymentDetails = () => {
  const { push } = useRouter();
  const pathname = usePathname();
  const markCartReviewed = useCheckoutStore((state) => state.markCartReviewed);
  const { data, isSuccess, isError, isPending, isFetching } = useGetCart();
  const cart = data?.singleResult;
  const isReviewCartRefreshing = pathname === AppRoutes.checkoutReview && isFetching;
  const showCartLoading = isPending || isReviewCartRefreshing;

  // نسخه فعلی سبد را فقط با اقدام صریح کاربر و پیش از ورود به مرحله ارسال تأیید می‌کند.
  const shippingHandler = () => {
    if (!cart?.isCheckoutEligible) return;

    if (pathname === AppRoutes.checkoutCart) {
      markCartReviewed(cart.updatedAt);
      push(AppRoutes.checkoutShipping);
      return;
    }
  };

  return (
    <aside
      className="border-border bg-surface sm:sticky! sm:top-32! col-span-1 h-fit! min-w-64! rounded-xl border p-5 sm:p-6"
      aria-label="خلاصه سبد خرید"
    >
      <UiHeading type="h2" className="border-nice-red w-fit border-b-2 pb-2 text-base">
        جزئیات پرداخت
      </UiHeading>

      {/* در مرحله مرور، قیمت‌های کش‌شده تا پایان دریافت پاسخ تازه Backend نمایش داده نمی‌شوند. */}
      {showCartLoading && (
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

      {isSuccess && cart && !showCartLoading && (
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
          {/* اقدام نهایی فقط در خلاصه پرداخت Review نمایش داده می‌شود و تا اتصال امن Backend غیرفعال می‌ماند. */}
          {pathname === AppRoutes.checkoutReview ? (
            <div className="border-border mt-6 border-t pt-6">
              <UiButton
                type="button"
                size="medium"
                variant="style_5"
                className="w-full!"
                disabled
                aria-describedby="review-payment-note"
              >
                ثبت سفارش و ادامه پرداخت
              </UiButton>
              {/* <UiP
                id="review-payment-note"
                variant="style_7"
                className="text-foreground/60 mt-3 text-xs"
              >
                ایجاد سفارش و شروع پرداخت پس از آماده‌شدن فرایند امن سمت سرور فعال می‌شود.
              </UiP> */}
              <UiP
                id="review-payment-note"
                variant="style_7"
                className="text-foreground/60 mt-3 text-xs"
              >
                برای پرداخت هزینه را به شماره کارت زیر واریز نمایید.
              </UiP>
            </div>
          ) : null}
          {pathname === AppRoutes.checkoutCart ? (
            <UiButton
              size="medium"
              variant="style_5"
              className="mt-6 w-full!"
              disabled={!cart.isCheckoutEligible}
              aria-label="ثبت سفارش"
              onClick={shippingHandler}
            >
              ثبت سفارش
            </UiButton>
          ) : null}
        </div>
      )}
      {pathname === AppRoutes.checkoutShipping ? (
        <ShippingCheckoutAction
          cart={cart}
          cartLoading={isPending || isFetching}
          cartFailed={isError}
        />
      ) : null}
    </aside>
  );
};
