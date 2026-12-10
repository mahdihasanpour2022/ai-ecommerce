'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import { toast } from 'sonner';
import type { CustomerAddressResponse } from '../interfaces/customer-address';
import { addressKeys, addressMutationKeys } from '../queries/address-query';

// انتخاب پیش‌فرض را با CSRF به Backend می‌سپارد و پس از موفقیت همهٔ مصرف‌کنندگان فهرست را تازه می‌کند.
export function useSetDefaultCustomerAddress() {
  return useRQSender<CustomerAddressResponse, string>({
    mutationKey: addressMutationKeys.setDefault(),
    request: {
      method: 'patch',
      url: (addressId) => ApiRoutes.customerAddresses.setDefault(addressId),
      axiosConfig: { customerAuth: { csrf: true, refreshEligible: true } },
    },
    invalidateQueryKeys: [addressKeys.list()],
    onSuccess() {
      toast.success('آدرس پیش‌فرض با موفقیت تغییر کرد.', { duration: 2_000 });
    },
    onError(error) {
      toast.error(error.message, { duration: 2_000 });
    },
  });
}
