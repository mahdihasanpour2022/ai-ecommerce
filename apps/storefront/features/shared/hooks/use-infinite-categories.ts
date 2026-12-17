'use client';

import type { PaginatedApiResponse } from '@/app/http/api-response';
import { ApiRoutes } from '@/constants/apiRoues';
import { useRQInfiniteFetcher } from '@/hooks/rq_hooks/use-rq-infinite-fetcher';
import { useEffect } from 'react';
import { toast } from 'sonner';

interface Category {
  readonly id: string;
  readonly name: string;
  readonly src: string | null;
}

const PAGE_SIZE = 10;

export function useInfiniteCategories() {
  const response = useRQInfiniteFetcher<PaginatedApiResponse<readonly Category[]>>({
    queryKey: ['categories', 'infinite-list', { pageSize: PAGE_SIZE }] as const,
    url: ApiRoutes.categoryPage,
    pageSize: PAGE_SIZE,
    staleTime: 30_000,
    gcTime: 30_000,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });

  const { error } = response;
  useEffect(() => {
    if (error) toast.error(error.message, { duration: 2_000 });
  }, [error]);

  return response;
}
