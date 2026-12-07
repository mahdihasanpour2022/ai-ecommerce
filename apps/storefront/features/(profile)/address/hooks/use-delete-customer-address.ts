'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import { toast } from 'sonner';
import type { CustomerAddressDeleteResponse } from '../interfaces/customer-address';
import { addressKeys } from '../queries/address-query';

// حذف آدرس را با CSRF انجام می‌دهد و بعد از موفقیت فهرست را تازه می‌کند.
export function useDeleteCustomerAddress() {
  return useRQSender<CustomerAddressDeleteResponse, string>({
    request: {
      method: 'delete',
      url: (addressId) => ApiRoutes.customerAddresses.item(addressId),
      axiosConfig: { customerAuth: { csrf: true, refreshEligible: true } },
    },
    invalidateQueryKeys: [addressKeys.list()],
    onSuccess() {
      toast.success('آدرس با موفقیت حذف شد.', { duration: 2_000 });
    },
    onError(error) {
      toast.error(error.message, { duration: 2_000 });
    },
  });
}
