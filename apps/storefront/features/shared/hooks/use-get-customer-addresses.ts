'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { useRQFetcher } from '@/hooks/rq_hooks/use-rq-fetcher';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { CustomerAddressesResponse } from '../../(profile)/address/interfaces/customer-address';
import { addressKeys } from '../../(profile)/address/queries/address-query';

// فهرست آدرس‌های مشتری احراز‌شده را می‌گیرد و خطای امن را اطلاع می‌دهد.
export function useGetCustomerAddresses(notifyOnError = true, enabled = true) {
  const query = useRQFetcher<CustomerAddressesResponse>({
    queryKey: addressKeys.list(),
    url: ApiRoutes.customerAddresses.list,
    paginate: false,
    enabled,
    axiosConfig: { customerAuth: { refreshEligible: true } },
    retry: true,
    gcTime: 10_000,
    staleTime: 10_000,
  });
  const { isError, error } = query;

  useEffect(() => {
    if (notifyOnError && isError && error) toast.error(error.message, { duration: 2_000 });
  }, [error, isError, notifyOnError]);

  return query;
}
