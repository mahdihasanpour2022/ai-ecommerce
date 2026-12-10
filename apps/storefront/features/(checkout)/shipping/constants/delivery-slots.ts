export interface DeliverySlot {
  id: string;
  startTime: string;
  endTime: string;
  label: string;
}

// شناسه و ساعت‌های هر بازه، قرارداد پایدار قابل‌ارسال به Backend را تشکیل می‌دهند.
export const deliverySlots: readonly DeliverySlot[] = [
  {
    id: 'slot_09_12',
    startTime: '09:00',
    endTime: '12:00',
    label: '9 صبح الی 12 ظهر',
  },
  {
    id: 'slot_12_15',
    startTime: '12:00',
    endTime: '15:00',
    label: '12 الی 15 ظهر',
  },
  {
    id: 'slot_15_18',
    startTime: '15:00',
    endTime: '18:00',
    label: '15 الی 18 عصر',
  },
  {
    id: 'slot_18_21',
    startTime: '18:00',
    endTime: '21:00',
    label: '18 الی 21 شب',
  },
];
