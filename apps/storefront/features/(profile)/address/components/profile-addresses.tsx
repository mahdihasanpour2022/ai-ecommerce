'use client';

import { UiButton } from '@/components/shared/ui';
import { useIsMutating } from '@tanstack/react-query';
import { useGetCustomerAddresses } from '../hooks/use-get-customer-addresses';
import { addressMutationKeys } from '../queries/address-query';
import { showCreateCustomerAddressModal } from './customer-address-modal-controller';

// امکان ثبت را فقط تا سقف سه آدرس و خارج از درخواست ایجاد فعال نگه می‌دارد.
export const ProfileAddresses = () => {
  const addressesQuery = useGetCustomerAddresses();
  const createRequestCount = useIsMutating({ mutationKey: addressMutationKeys.create() });
  const addressLimitReached = (addressesQuery.data?.result.length ?? 0) >= 3;
  const createPending = createRequestCount > 0;

  return (
    <div>
      <UiButton
        type="button"
        size="medium"
        className="w-fit!"
        disabled={addressLimitReached || createPending}
        loading={createPending}
        onClick={showCreateCustomerAddressModal}
      >
        ثبت آدرس جدید
      </UiButton>
    </div>
  );
};
