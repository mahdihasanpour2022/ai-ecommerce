import { Skeleton } from '@/components/shared';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { createDeliveryDays } from '@/features/(checkout)/shipping/utils/create-delivery-days';
import clsx from 'clsx';
import { useMemo, useSyncExternalStore } from 'react';

// snapshotهای ثابت، محاسبه تاریخ وابسته به زمان را تا پس از hydration مرورگر عقب می‌اندازند.
const subscribeToHydration = () => () => undefined;
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export const ShippingDate = () => {
  // انتخاب تاریخ مستقیماً از منبع مشترک Checkout خوانده و در همان منبع به‌روزرسانی می‌شود.
  const deliveryDate = useCheckoutStore((state) => state.deliveryDate);
  const selectDeliveryDate = useCheckoutStore((state) => state.selectDeliveryDate);
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const deliveryDays = useMemo(
    () => (isHydrated ? createDeliveryDays(new Date()) : null),
    [isHydrated],
  );

  return (
    <fieldset className="mt-5 grid w-full max-w-full min-w-0 grid-cols-1 overflow-hidden pb-10">
      <legend className="text-foreground border-nice-red border-b-2 pt-4 pb-2 pl-2 text-sm font-bold sm:text-base">
        انتخاب تاریخ ارسال
      </legend>

      {deliveryDays === null ? (
        <div
          role="status"
          aria-label="در حال آماده‌سازی روزهای ارسال"
          className="mt-4 flex w-full min-w-0 gap-3 overflow-hidden"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={`shipping-day-loading-${index}`} className="h-20 min-w-24 shrink-0" />
          ))}
        </div>
      ) : (
        <div className="scrollbar-gray mt-4 flex w-full max-w-full min-w-0 gap-3 overflow-x-auto overscroll-x-contain pb-2">
          {deliveryDays.map((deliveryDay) => {
            const isSelected = deliveryDate === deliveryDay.date;

            return (
              <div key={deliveryDay.date} className="relative shrink-0">
                <input
                  id={`shipping-day-${deliveryDay.date}`}
                  type="radio"
                  name="shipping-day"
                  value={deliveryDay.date}
                  checked={isSelected}
                  className="peer absolute top-0 right-0 size-px opacity-0"
                  onChange={() => selectDeliveryDate(deliveryDay.date)}
                />
                <label
                  htmlFor={`shipping-day-${deliveryDay.date}`}
                  className={clsx(
                    'border-border bg-surface text-foreground/70 flex min-h-20 min-w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 px-4 py-3 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
                    isSelected && 'border-nice-red text-nice-red bg-nice-red/5!',
                  )}
                >
                  <span className="text-sm font-bold">{deliveryDay.weekday}</span>
                  <span className="text-xs">{deliveryDay.formattedDate}</span>
                </label>
              </div>
            );
          })}
        </div>
      )}
    </fieldset>
  );
};
