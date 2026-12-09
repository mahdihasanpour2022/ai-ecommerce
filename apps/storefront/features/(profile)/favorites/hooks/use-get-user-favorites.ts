import { ApiRoutes } from '@/constants/apiRoues';
import { favoriteKeys } from '@/features/shared/queries/favorite-query';
import { useRQInfiniteFetcher } from '@/hooks/rq_hooks/use-rq-infinite-fetcher';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { FavoritesResponse } from '../interfaces/favorite-products';

interface GetUserFavoritesParams {
  readonly pageSize?: number;
  readonly enabled?: boolean;
}

export function useGetUserFavorites({
  pageSize = 10,
  enabled = true,
}: GetUserFavoritesParams = {}) {
  const query = useRQInfiniteFetcher<FavoritesResponse>({
    url: ApiRoutes.favorite,
    queryKey: favoriteKeys.infiniteList(pageSize),
    pageSize,
    enabled,
    axiosConfig: {
      customerAuth: { refreshEligible: true },
    },
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });

  const { error, isError } = query;
  useEffect(() => {
    if (isError && error) toast.error(error.message, { duration: 2_000 });
  }, [isError, error]);

  return query;
}
