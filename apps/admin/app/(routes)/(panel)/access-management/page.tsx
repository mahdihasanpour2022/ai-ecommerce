import type { Metadata } from 'next';
import { headers } from 'next/headers';

import AccessManagementRouteContent from '@/features/access-management/components/access-management-route-content';
import {
  AUTH_STATE_HEADER,
  decodeAuthenticationHeader,
} from '@/app/auth/server-auth-header';
import { ADMIN_ACCESS_MANAGE_PERMISSION } from '@/features/access-management/interfaces/admin-access-contract';

export const metadata: Metadata = {
  title: 'مدیریت دسترسی‌ها',
  description: 'مدیریت دسترسی ادمین‌های پنل فروشگاه',
};

export const dynamic = 'force-dynamic';

export default async function AccessManagementPage() {
  const requestHeaders = await headers();
  const current = decodeAuthenticationHeader(requestHeaders.get(AUTH_STATE_HEADER));
  const serverAuthorized =
    current?.authorization.permissions.includes(ADMIN_ACCESS_MANAGE_PERMISSION) ?? false;

  return <AccessManagementRouteContent serverAuthorized={serverAuthorized} />;
}
