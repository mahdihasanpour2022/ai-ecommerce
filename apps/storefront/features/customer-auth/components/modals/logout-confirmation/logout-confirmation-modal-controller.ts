import { Reoverlay } from 'reoverlay';

// کنترل نمایش این مودال داخل مرز فیچر احراز هویت مشتری باقی می‌ماند.
export const LOGOUT_CONFIRMATION_MODAL_NAME = 'LogoutConfirmationModal';

export function showLogoutConfirmationModal(): void {
  Reoverlay.showModal(LOGOUT_CONFIRMATION_MODAL_NAME);
}

export function hideLogoutConfirmationModal(): void {
  Reoverlay.hideModal(LOGOUT_CONFIRMATION_MODAL_NAME);
}
