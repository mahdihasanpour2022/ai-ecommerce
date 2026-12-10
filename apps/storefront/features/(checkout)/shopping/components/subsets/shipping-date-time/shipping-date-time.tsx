'use client';

import { useState } from 'react';
import { ShippingDate } from './subsets/shipping-date';
import { ShippingTime } from './subsets/shipping-time';

export interface selectDateTime {
  selectedDayId: string | null;
  selectedTime: string | null;
}

export const ShippingDateTime = () => {
  const [selectedDayTime, setSelectedDayTime] = useState<selectDateTime | null>(null);

  return (
    <>
      <ShippingDate selectedDayTime={selectedDayTime} setSelectedDayTime={setSelectedDayTime} />
      {selectedDayTime?.selectedDayId && (
        <ShippingTime selectedDayTime={selectedDayTime} setSelectedDayTime={setSelectedDayTime} />
      )}
    </>
  );
};
