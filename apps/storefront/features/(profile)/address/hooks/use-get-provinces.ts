'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { useRQFetcher } from '@/hooks/rq_hooks/use-rq-fetcher';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { LocationsResponse } from '../interfaces/customer-address';
import { locationKeys } from '../queries/location-query';

// گزینه‌های استان را از API دریافت و خطای امن آن را نمایش می‌دهد.
export function useGetProvinces() {
  const query = useRQFetcher<LocationsResponse>({
    queryKey: locationKeys.provinces,
    url: ApiRoutes.locations.provinces,
    paginate: false,
    retry: false,
  });
  const { isError, error } = query;

  useEffect(() => {
    if (isError && error) toast.error(error.message, { duration: 2_000 });
  }, [isError, error]);

  return query;
}
