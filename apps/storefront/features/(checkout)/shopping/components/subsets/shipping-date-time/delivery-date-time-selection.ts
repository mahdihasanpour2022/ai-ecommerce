export interface DeliveryDateTimeSelection {
  deliveryDate: string | null;
  deliverySlotId: string | null;
}

// تغییر تاریخ همیشه بازه وابسته به تاریخ قبلی را نامعتبر می‌کند.
export function selectDeliveryDate(
  currentSelection: DeliveryDateTimeSelection,
  deliveryDate: string,
): DeliveryDateTimeSelection {
  return {
    ...currentSelection,
    deliveryDate,
    deliverySlotId: null,
  };
}
