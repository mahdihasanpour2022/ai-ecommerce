import type { ApiResponse } from '@/app/http/api-response';

export const ADMIN_ACCESS_MANAGE_PERMISSION = 'admin.access.manage';

export interface AdminAccess {
  readonly id: string;
  readonly mobile: string;
  readonly displayName: string | null;
  readonly role: 'ADMIN' | 'SUPER_ADMIN';
  readonly createdAt: string;
  readonly lastVisitedAt: string | null;
}

export type AdminAccessListResponse = ApiResponse<readonly AdminAccess[], null, null>;
export type CreateAdminAccessResponse = ApiResponse<null, AdminAccess, null>;
export type RevokeAdminAccessResponse = ApiResponse<null, null, null>;

export interface CreateAdminAccessVariables {
  readonly mobile: string;
  readonly firstName: string;
  readonly lastName: string;
}
