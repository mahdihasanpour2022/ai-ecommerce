import { DeleteCustomerAddressModal } from './delete-customer-address-modal';
import { DELETE_CUSTOMER_ADDRESS_MODAL_NAME } from './delete-customer-address-modal-controller';
import { CustomerAddressModal } from './modals/customer-address-modal';
import { CUSTOMER_ADDRESS_MODAL_NAME } from './modals/customer-address-modal-controller';

export const customerAddressModalRegistrations = [
  { name: CUSTOMER_ADDRESS_MODAL_NAME, component: CustomerAddressModal },
  { name: DELETE_CUSTOMER_ADDRESS_MODAL_NAME, component: DeleteCustomerAddressModal },
] as const;
