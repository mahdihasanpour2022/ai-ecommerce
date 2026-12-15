'use client';

import { adminAccessKeys } from '@/features/access-management/hooks/query-keys/admin-access-keys';
import type { AdminAccessListResponse } from '@/features/access-management/interfaces/admin-access-contract';
import { useRQFetcher } from '@/hooks/rq_hooks/useRQFetcher';

export function useGetAdminAccess() {
  return useRQFetcher<AdminAccessListResponse>({
    queryKey: adminAccessKeys.list(),
    url: '/admin-access',
    staleTime: 5000,
    gcTime: 30_000,
  });
}
