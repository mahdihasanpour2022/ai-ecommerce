import type { CustomerAddress } from '@/features/(profile)/address/interfaces/customer-address';
import { Reoverlay } from 'reoverlay';

export const CUSTOMER_ADDRESS_MODAL_NAME = 'CustomerAddressModal';

export type CustomerAddressModalProps = {
  readonly address?: CustomerAddress;
};

// فرم ثبت را با وضعیت تازه و بدون داده ویرایش نمایش می‌دهد.
export function showCreateCustomerAddressModal(): void {
  Reoverlay.showModal<CustomerAddressModalProps>(CUSTOMER_ADDRESS_MODAL_NAME, {});
}

// فرم ویرایش را با تمام داده‌های آدرس انتخاب‌شده نمایش می‌دهد.
export function showEditCustomerAddressModal(address: CustomerAddress): void {
  Reoverlay.showModal<CustomerAddressModalProps>(CUSTOMER_ADDRESS_MODAL_NAME, { address });
}

// بستن از هر مسیر را به یک نقطه واحد می‌سپارد تا فرم از نو ساخته شود.
export function hideCustomerAddressModal(): void {
  Reoverlay.hideModal(CUSTOMER_ADDRESS_MODAL_NAME);
}
