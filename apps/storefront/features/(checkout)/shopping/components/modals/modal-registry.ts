import { ChangeCustomerAddressModal } from './change-customer-address-modal';
import { CHANGE_CUSTOMER_ADDRESS_MODAL_NAME } from './change-customer-address-modal-controller';

export const shoppingModalRegistrations = [
  { name: CHANGE_CUSTOMER_ADDRESS_MODAL_NAME, component: ChangeCustomerAddressModal },
] as const;
