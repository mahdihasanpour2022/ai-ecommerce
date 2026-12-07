import { CustomerAddressModal } from './customer-address-modal';
import { CUSTOMER_ADDRESS_MODAL_NAME } from './customer-address-modal-controller';

export const customerAddressModalRegistrations = [
  { name: CUSTOMER_ADDRESS_MODAL_NAME, component: CustomerAddressModal },
] as const;
