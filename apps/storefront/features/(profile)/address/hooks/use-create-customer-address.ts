'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import { toast } from 'sonner';
import type { CustomerAddressInput, CustomerAddressResponse } from '../interfaces/customer-address';
import { addressKeys, addressMutationKeys } from '../queries/address-query';

// ایجاد آدرس را با CSRF انجام می‌دهد و پس از موفقیت فهرست را تازه می‌کند.
export function useCreateCustomerAddress() {
  return useRQSender<CustomerAddressResponse, CustomerAddressInput>({
    mutationKey: addressMutationKeys.create(),
    request: {
      method: 'post',
      url: ApiRoutes.customerAddresses.list,
      body: (input) => input,
      axiosConfig: { customerAuth: { csrf: true, refreshEligible: true } },
    },
    invalidateQueryKeys: [addressKeys.list()],
    onSuccess() {
      toast.success('آدرس با موفقیت ثبت شد.', { duration: 2_000 });
    },
    onError(error) {
      toast.error(error.message, { duration: 2_000 });
    },
  });
}
