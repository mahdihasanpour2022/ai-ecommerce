import { UiInputRadio } from '@/components/shared/ui';
import { deliverySlots } from '../../../../constants/delivery-slots';

interface Props {
  deliverySlotId: string | null;
  onDeliverySlotChange: (deliverySlotId: string) => void;
}

export const ShippingTime = ({ deliverySlotId, onDeliverySlotChange }: Props) => {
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
            onChange={() => onDeliverySlotChange(deliverySlot.id)}
          />
        </div>
      ))}
    </fieldset>
  );
};
