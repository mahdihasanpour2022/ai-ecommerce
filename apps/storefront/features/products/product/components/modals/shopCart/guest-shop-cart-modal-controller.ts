import { Reoverlay } from 'reoverlay';

export const GUEST_SHOP_CART_MODAL_NAME = 'GuestShopCartModal';

export type GuestShopCartModalProps = {
  readonly returnTo?: string;
};

// پنجره ورود را با مقصد امن اختیاری نمایش می‌دهد تا هر فراخوان پس از ورود به جریان خودش بازگردد.
export function showGuestShopCartModal(returnTo?: string): void {
  Reoverlay.showModal<GuestShopCartModalProps>(
    GUEST_SHOP_CART_MODAL_NAME,
    returnTo === undefined ? {} : { returnTo },
  );
}

// پنجره ورود به سبد خرید مهمان را بدون وابستگی به محل فراخوانی می‌بندد.
export function hideGuestShopCartModal(): void {
  Reoverlay.hideModal(GUEST_SHOP_CART_MODAL_NAME);
}
