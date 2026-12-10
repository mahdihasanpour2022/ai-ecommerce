import { UiInputRadio } from '@/components/shared/ui';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { deliverySlots } from '../../../../constants/delivery-slots';

export const ShippingTime = () => {
  // بازه ارسال فقط برای تاریخ انتخاب‌شده نمایش داده و مستقیماً در Checkout Store ثبت می‌شود.
  const deliveryDate = useCheckoutStore((state) => state.deliveryDate);
  const deliverySlotId = useCheckoutStore((state) => state.deliverySlotId);
  const selectDeliverySlot = useCheckoutStore((state) => state.selectDeliverySlot);

  if (!deliveryDate) {
    return null;
  }

  return (
    <fieldset className="flex flex-col items-start justify-start gap-2">
      <legend className="sr-only">انتخاب بازه ارسال</legend>

      {/* فقط شناسه پایدار بازه در State نگه‌داری می‌شود و ساعت نمایشی وارد payload نمی‌شود. */}
      {deliverySlots.map((deliverySlot) => (
        <div key={deliverySlot.id} className="w-full border-b border-foreground/15">
          <UiInputRadio
            id={`delivery-slot-${deliverySlot.id}`}
            name="delivery-slot"
            value={deliverySlot.id}
            checked={deliverySlotId === deliverySlot.id}
            label={deliverySlot.label}
            onChange={() => selectDeliverySlot(deliverySlot.id)}
          />
        </div>
      ))}
    </fieldset>
  );
};
