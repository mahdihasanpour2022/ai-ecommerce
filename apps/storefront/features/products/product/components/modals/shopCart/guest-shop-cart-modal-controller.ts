import { Reoverlay } from 'reoverlay';

export const GUEST_SHOP_CART_MODAL_NAME = 'GuestShopCartModal';

// پنجره ورود به سبد خرید مهمان را از هر مصرف‌کننده‌ای نمایش می‌دهد.
export function showGuestShopCartModal(): void {
  Reoverlay.showModal(GUEST_SHOP_CART_MODAL_NAME);
}

// پنجره ورود به سبد خرید مهمان را بدون وابستگی به محل فراخوانی می‌بندد.
export function hideGuestShopCartModal(): void {
  Reoverlay.hideModal(GUEST_SHOP_CART_MODAL_NAME);
}
