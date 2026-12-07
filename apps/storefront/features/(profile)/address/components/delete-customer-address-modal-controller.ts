import { Reoverlay } from 'reoverlay';
import type { CustomerAddress } from '../interfaces/customer-address';

export const DELETE_CUSTOMER_ADDRESS_MODAL_NAME = 'DeleteCustomerAddressModal';

export type DeleteCustomerAddressModalProps = {
  readonly address: Pick<CustomerAddress, 'id' | 'title'>;
};

// آدرس انتخاب‌شده را برای نمایش عنوان و ارسال شناسه به مودال حذف می‌سپارد.
export function showDeleteCustomerAddressModal(address: CustomerAddress): void {
  Reoverlay.showModal<DeleteCustomerAddressModalProps>(DELETE_CUSTOMER_ADDRESS_MODAL_NAME, {
    address: { id: address.id, title: address.title },
  });
}

// بستن مودال حذف را از مسیرهای انصراف و موفقیت یکپارچه می‌کند.
export function hideDeleteCustomerAddressModal(): void {
  Reoverlay.hideModal(DELETE_CUSTOMER_ADDRESS_MODAL_NAME);
}
