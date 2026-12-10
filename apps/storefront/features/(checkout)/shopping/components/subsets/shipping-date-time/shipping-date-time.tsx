'use client';

import { useState } from 'react';
import { selectDeliveryDate } from './delivery-date-time-selection';
import { ShippingDate } from './subsets/shipping-date';
import { ShippingTime } from './subsets/shipping-time';

export const ShippingDateTime = () => {
  // تاریخ میلادی و شناسه بازه به‌صورت دو مقدار مستقل و قابل‌ارسال نگه‌داری می‌شوند.
  const [deliveryDate, setDeliveryDate] = useState<string | null>(null);
  const [deliverySlotId, setDeliverySlotId] = useState<string | null>(null);

  // انتخاب تاریخ جدید، بازه انتخاب‌شده برای تاریخ قبلی را هم‌زمان پاک می‌کند.
  const handleDeliveryDateChange = (nextDeliveryDate: string) => {
    const nextSelection = selectDeliveryDate({ deliveryDate, deliverySlotId }, nextDeliveryDate);

    setDeliveryDate(nextSelection.deliveryDate);
    setDeliverySlotId(nextSelection.deliverySlotId);
  };

  return (
    <>
      <ShippingDate deliveryDate={deliveryDate} onDeliveryDateChange={handleDeliveryDateChange} />
      {deliveryDate && (
        <ShippingTime deliverySlotId={deliverySlotId} onDeliverySlotChange={setDeliverySlotId} />
      )}
    </>
  );
};
