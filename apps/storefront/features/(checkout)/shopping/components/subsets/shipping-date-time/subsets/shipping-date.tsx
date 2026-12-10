import { Skeleton } from '@/components/shared';
import { createDeliveryDays } from '@/features/(checkout)/shopping/utils/create-delivery-days';
import clsx from 'clsx';
import { Dispatch, SetStateAction, useMemo, useSyncExternalStore } from 'react';
import { selectDateTime } from '../shipping-date-time';

// snapshotهای ثابت، محاسبه تاریخ وابسته به زمان را تا پس از hydration مرورگر عقب می‌اندازند.
const subscribeToHydration = () => () => undefined;
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

interface Props {
  selectedDayTime: selectDateTime | null;
  setSelectedDayTime: Dispatch<SetStateAction<selectDateTime | null>>;
}

export const ShippingDate = ({ selectedDayTime, setSelectedDayTime }: Props) => {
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
    <fieldset className="mt-5 min-w-0 pb-10">
      <legend className="text-foreground border-nice-red border-b-2 pt-4 pb-2 pl-2 text-sm font-bold sm:text-base">
        انتخاب تاریخ ارسال
      </legend>

      {deliveryDays === null ? (
        <div
          role="status"
          aria-label="در حال آماده‌سازی روزهای ارسال"
          className="mt-4 flex gap-3 overflow-hidden"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={`shipping-day-loading-${index}`} className="h-20 min-w-24 shrink-0" />
          ))}
        </div>
      ) : (
        <div className="scrollbar-gray mt-4 flex gap-3 overflow-x-auto overscroll-x-contain pb-2">
          {deliveryDays.map((deliveryDay) => {
            const isSelected = selectedDayTime?.selectedDayId === deliveryDay.id;

            return (
              <div key={deliveryDay.id} className="shrink-0">
                <input
                  id={`shipping-day-${deliveryDay.id}`}
                  type="radio"
                  name="shipping-day"
                  value={deliveryDay.id}
                  checked={isSelected}
                  className="peer sr-only"
                  onChange={() =>
                    setSelectedDayTime((prev) => ({ ...prev, selectedDayId: deliveryDay.id }))
                  }
                />
                <label
                  htmlFor={`shipping-day-${deliveryDay.id}`}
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
