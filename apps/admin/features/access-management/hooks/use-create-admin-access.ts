'use client';

import { adminAccessKeys } from '@/features/access-management/hooks/query-keys/admin-access-keys';
import type {
  CreateAdminAccessResponse,
  CreateAdminAccessVariables,
} from '@/features/access-management/interfaces/admin-access-contract';
import { useRQSender } from '@/hooks/rq_hooks/useRQSender';

export function useCreateAdminAccess() {
  return useRQSender<CreateAdminAccessResponse, CreateAdminAccessVariables>({
    mutationKey: ['admin-access', 'create'],
    request: {
      method: 'post',
      url: '/admin-access',
      body: ({ mobile, firstName, lastName }) => ({ mobile, firstName, lastName }),
    },
    invalidateQueryKeys: [adminAccessKeys.list()],
  });
}
