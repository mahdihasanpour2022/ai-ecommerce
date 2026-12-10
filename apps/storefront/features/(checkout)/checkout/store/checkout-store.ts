import { create } from 'zustand';

export interface CheckoutFlowState {
  readonly reviewedCartUpdatedAt: string | null;
  readonly shippingAddressId: string | null;
  readonly deliveryDate: string | null;
  readonly deliverySlotId: string | null;
}

interface CheckoutStore extends CheckoutFlowState {
  readonly markCartReviewed: (updatedAt: string) => void;
  readonly selectShippingAddress: (addressId: string | null) => void;
  readonly selectDeliveryDate: (date: string) => void;
  readonly selectDeliverySlot: (slotId: string) => void;
  readonly invalidateAfterCartChange: () => void;
  readonly resetCheckout: () => void;
}

const initialCheckoutState: CheckoutFlowState = {
  reviewedCartUpdatedAt: null,
  shippingAddressId: null,
  deliveryDate: null,
  deliverySlotId: null,
};

// state جریان Checkout فقط در حافظه نگه‌داری می‌شود و تغییر Cart مراحل بعدی را نامعتبر می‌کند.
export const checkoutStore = create<CheckoutStore>()((set) => ({
  ...initialCheckoutState,
  markCartReviewed: (updatedAt) =>
    set((state) =>
      state.reviewedCartUpdatedAt === updatedAt
        ? state
        : {
            reviewedCartUpdatedAt: updatedAt,
            shippingAddressId: null,
            deliveryDate: null,
            deliverySlotId: null,
          },
    ),
  selectShippingAddress: (addressId) => set({ shippingAddressId: addressId }),
  selectDeliveryDate: (date) => set({ deliveryDate: date, deliverySlotId: null }),
  selectDeliverySlot: (slotId) => set({ deliverySlotId: slotId }),
  invalidateAfterCartChange: () => set(initialCheckoutState),
  resetCheckout: () => set(initialCheckoutState),
}));

// هر مصرف‌کننده فقط به slice موردنیاز خود از جریان Checkout مشترک می‌شود.
export function useCheckoutStore<T>(selector: (state: CheckoutStore) => T): T {
  return checkoutStore(selector);
}
