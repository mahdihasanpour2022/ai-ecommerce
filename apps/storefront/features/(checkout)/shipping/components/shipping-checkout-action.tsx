import { UiButton, UiP } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { deliverySlots } from '@/features/(checkout)/shipping/constants/delivery-slots';
import { createDeliveryDays } from '@/features/(checkout)/shipping/utils/create-delivery-days';
import { getShippingCheckoutBlocker } from '@/features/(checkout)/shipping/utils/get-shipping-checkout-blocker';
import { useGetCustomerAddresses } from '@/features/shared/hooks/use-get-customer-addresses';
import type { CartResult } from '@/features/shared/interfaces/cart';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

interface ShippingCheckoutActionProps {
  readonly cart: CartResult | undefined;
  readonly cartLoading: boolean;
  readonly cartFailed: boolean;
}

// وضعیت Cart، آدرس و زمان تحویل را از منابع معتبر جمع می‌کند و اقدام مرحله ارسال را می‌سازد.
export const ShippingCheckoutAction = ({
  cart,
  cartLoading,
  cartFailed,
}: ShippingCheckoutActionProps) => {
  const { push } = useRouter();
  const addressesQuery = useGetCustomerAddresses(false);
  const reviewedCartUpdatedAt = useCheckoutStore((state) => state.reviewedCartUpdatedAt);
  const shippingAddressId = useCheckoutStore((state) => state.shippingAddressId);
  const deliveryDate = useCheckoutStore((state) => state.deliveryDate);
  const deliverySlotId = useCheckoutStore((state) => state.deliverySlotId);
  const navigationStarted = useRef(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const addresses = addressesQuery.data?.result ?? [];

  const blocker = getShippingCheckoutBlocker({
    cartExists: Boolean(cart),
    isCheckoutEligible: cart?.isCheckoutEligible ?? false,
    cartUpdatedAt: cart?.updatedAt ?? null,
    reviewedCartUpdatedAt,
    shippingAddressId,
    currentAddressIds: addresses.map((address) => address.id),
    deliveryDate,
    validDeliveryDates: createDeliveryDays(new Date()).map((day) => day.date),
    deliverySlotId,
    validDeliverySlotIds: deliverySlots.map((slot) => slot.id),
    queriesLoading: cartLoading || addressesQuery.isPending || addressesQuery.isFetching,
    queriesFailed: cartFailed || addressesQuery.isError,
  });

  // اعتبارسنجی نهایی و قفل همزمانی پیش از ورود به مرحله مرور سفارش دوباره اعمال می‌شود.
  const reviewOrder = () => {
    if (blocker || navigationStarted.current) return;

    navigationStarted.current = true;
    setIsNavigating(true);
    try {
      push(AppRoutes.checkoutReview);
    } catch (error) {
      navigationStarted.current = false;
      setIsNavigating(false);
      throw error;
    }
  };

  return (
    <div className="mt-6">
      <UiButton
        size="medium"
        variant="style_5"
        className="w-full!"
        disabled={blocker !== null}
        loading={isNavigating}
        aria-label="تأیید آدرس و زمان تحویل"
        aria-describedby={blocker ? 'shipping-checkout-blocker' : undefined}
        onClick={reviewOrder}
      >
        تأیید آدرس و زمان تحویل
      </UiButton>
      {blocker ? (
        <UiP
          id="shipping-checkout-blocker"
          className="text-nice-red/70! pt-2 text-xs font-bold!"
          variant="style_7"
          role={cartFailed || addressesQuery.isError ? 'alert' : 'status'}
        >
          {blocker}
        </UiP>
      ) : null}
    </div>
  );
};
