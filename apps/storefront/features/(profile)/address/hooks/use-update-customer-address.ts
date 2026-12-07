'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { useRQSender } from '@/hooks/rq_hooks/use-rq-sender';
import type { CustomerAddressResponse, CustomerAddressUpdate } from '../interfaces/customer-address';
import { addressKeys } from '../queries/address-query';
import { toast } from 'sonner';

interface UpdateCustomerAddressVariables {
  readonly addressId: string;
  readonly input: CustomerAddressUpdate;
}

// فقط فیلدهای ورودی را به PATCH می‌فرستد و فهرست آدرس‌ها را تازه می‌کند.
export function useUpdateCustomerAddress() {
  return useRQSender<CustomerAddressResponse, UpdateCustomerAddressVariables>({
    request: {
      method: 'patch',
      url: ({ addressId }) => ApiRoutes.customerAddresses.item(addressId),
      body: ({ input }) => input,
      axiosConfig: { customerAuth: { csrf: true, refreshEligible: true } },
    },
    invalidateQueryKeys: [addressKeys.list()],
    onSuccess() {
      toast.success('آدرس با موفقیت ویرایش شد.', { duration: 2_000 });
    },
    onError(error) {
      toast.error(error.message, { duration: 2_000 });
    },
  });
}
