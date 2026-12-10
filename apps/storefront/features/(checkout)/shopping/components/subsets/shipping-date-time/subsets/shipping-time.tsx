import { UiButton, UiSpan } from '@/components/shared/ui';
import clsx from 'clsx';
import { Dispatch, SetStateAction } from 'react';
import { selectDateTime } from '../shipping-date-time';

interface Props {
  selectedDayTime: selectDateTime | null;
  setSelectedDayTime: Dispatch<SetStateAction<selectDateTime | null>>;
}

export const ShippingTime = ({ selectedDayTime, setSelectedDayTime }: Props) => {
  const shippingTimePeriods = [
    { time: '9-12', fa_text: '9 صبح الی 12 ظهر' },
    { time: '12-15', fa_text: '12 الی 15 ظهر' },
    { time: '15-18', fa_text: '15 الی 18 عصر' },
    { time: '18-21', fa_text: '18 الی 21 شب' },
  ];

  return (
    <div className="flex flex-col items-start justify-start gap-2">
      {shippingTimePeriods.map((timePeriod) => (
        <UiButton
          key={timePeriod.time}
          className="flex items-center justify-start gap-2"
          onClick={() => setSelectedDayTime((prev) => ({ ...prev, selectedTime: timePeriod.time }))}
        >
          <UiSpan
            variant="style_5"
            className={clsx(
              'h-6! w-6!',
              selectedDayTime?.selectedTime === timePeriod.time
                ? 'bg-nice-red/20 border-nice-red border-4'
                : 'border-foreground/50 border bg-white',
            )}
          />

          <UiSpan
            variant="style_8"
            className={clsx(
              '',
              selectedDayTime?.selectedTime === timePeriod.time
                ? 'text-nice-red/90!'
                : 'text-foreground/70!',
            )}
          >
            {timePeriod.fa_text}
          </UiSpan>
        </UiButton>
      ))}
    </div>
  );
};
