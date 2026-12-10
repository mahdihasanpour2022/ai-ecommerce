export interface ShippingCheckoutValidationInput {
  readonly cartExists: boolean;
  readonly isCheckoutEligible: boolean;
  readonly cartUpdatedAt: string | null;
  readonly reviewedCartUpdatedAt: string | null;
  readonly shippingAddressId: string | null;
  readonly currentAddressIds: readonly string[];
  readonly deliveryDate: string | null;
  readonly validDeliveryDates: readonly string[];
  readonly deliverySlotId: string | null;
  readonly validDeliverySlotIds: readonly string[];
  readonly queriesLoading: boolean;
  readonly queriesFailed: boolean;
}

// نخستین پیش‌نیاز نامعتبر مرحله ارسال را به پیام فارسی قابل‌نمایش تبدیل می‌کند.
export function getShippingCheckoutBlocker({
  cartExists,
  isCheckoutEligible,
  cartUpdatedAt,
  reviewedCartUpdatedAt,
  shippingAddressId,
  currentAddressIds,
  deliveryDate,
  validDeliveryDates,
  deliverySlotId,
  validDeliverySlotIds,
  queriesLoading,
  queriesFailed,
}: ShippingCheckoutValidationInput): string | null {
  if (queriesLoading) return 'در حال دریافت اطلاعات سبد خرید و آدرس‌ها هستیم.';
  if (queriesFailed) return 'دریافت اطلاعات ضروری ناموفق بود؛ دوباره تلاش کنید.';
  if (!cartExists) return 'سبد خرید معتبری برای ادامه وجود ندارد.';
  if (!isCheckoutEligible) return 'برای ادامه، کالاهای ناموجود یا غیرفعال را از سبد حذف کنید.';
  if (!cartUpdatedAt || reviewedCartUpdatedAt !== cartUpdatedAt) {
    return 'سبد خرید تغییر کرده است؛ برای تأیید دوباره به مرحله سبد خرید برگردید.';
  }
  if (!shippingAddressId || !currentAddressIds.includes(shippingAddressId)) {
    return 'یک آدرس ارسال معتبر انتخاب کنید.';
  }
  if (!deliveryDate || !validDeliveryDates.includes(deliveryDate)) {
    return 'یک تاریخ ارسال معتبر انتخاب کنید.';
  }
  if (!deliverySlotId || !validDeliverySlotIds.includes(deliverySlotId)) {
    return 'یک بازه زمانی معتبر برای ارسال انتخاب کنید.';
  }

  return null;
}
