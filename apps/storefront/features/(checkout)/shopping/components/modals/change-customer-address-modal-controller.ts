import type { CustomerAddress } from '@/features/(profile)/address/interfaces/customer-address';
import { Reoverlay } from 'reoverlay';

export const CHANGE_CUSTOMER_ADDRESS_MODAL_NAME = 'ChangeCustomerAddressModal';

export type ChangeCustomerAddressModalProps = {
  readonly addresses: readonly CustomerAddress[];
};

// فهرست فعلی آدرس‌ها را برای انتخاب امن آدرس پیش‌فرض در سبد خرید به مودال می‌سپارد.
export function showChangeCustomerAddressModal(addresses: readonly CustomerAddress[]): void {
  Reoverlay.showModal<ChangeCustomerAddressModalProps>(CHANGE_CUSTOMER_ADDRESS_MODAL_NAME, {
    addresses,
  });
}

// بستن مودال انتخاب آدرس را برای مسیر انصراف و موفقیت یکپارچه می‌کند.
export function hideChangeCustomerAddressModal(): void {
  Reoverlay.hideModal(CHANGE_CUSTOMER_ADDRESS_MODAL_NAME);
}
