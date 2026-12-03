import { LogoutConfirmationModal } from './logout-confirmation/logout-confirmation-modal';
import { LOGOUT_CONFIRMATION_MODAL_NAME } from './logout-confirmation/logout-confirmation-modal-controller';

export const customerAuthModalRegistrations = [
  { name: LOGOUT_CONFIRMATION_MODAL_NAME, component: LogoutConfirmationModal },
] as const;
