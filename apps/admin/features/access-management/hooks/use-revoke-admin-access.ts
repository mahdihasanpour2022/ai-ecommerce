'use client';

import { adminAccessKeys } from '@/features/access-management/hooks/query-keys/admin-access-keys';
import type { RevokeAdminAccessResponse } from '@/features/access-management/interfaces/admin-access-contract';
import { useRQDeleter } from '@/hooks/rq_hooks/useRQDeleter';

export function useRevokeAdminAccess() {
  return useRQDeleter<RevokeAdminAccessResponse, string>({
    mutationKey: ['admin-access', 'revoke'],
    request: {
      method: 'delete',
      url: (adminId) => `/admin-access/${encodeURIComponent(adminId)}`,
    },
    invalidateQueryKeys: [adminAccessKeys.list()],
  });
}
