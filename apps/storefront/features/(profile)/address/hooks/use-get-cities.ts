'use client';

import { ApiRoutes } from '@/constants/apiRoues';
import { useRQFetcher } from '@/hooks/rq_hooks/use-rq-fetcher';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { LocationsResponse } from '../interfaces/customer-address';
import { locationKeys } from '../queries/location-query';

// شهرها را فقط برای استان انتخاب‌شده می‌گیرد و خطای امن را نمایش می‌دهد.
export function useGetCities(provinceId: string) {
  const query = useRQFetcher<LocationsResponse>({
    queryKey: locationKeys.cities(provinceId),
    url: ApiRoutes.locations.cities,
    axiosConfig: { params: { provinceId } },
    paginate: false,
    enabled: Boolean(provinceId),
    retry: false,
  });
  const { isError, error } = query;

  useEffect(() => {
    if (isError && error) toast.error(error.message, { duration: 2_000 });
  }, [isError, error]);

  return query;
}
