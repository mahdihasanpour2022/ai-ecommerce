import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Suspense } from 'react';

import { AUTH_STATE_HEADER, decodeAuthenticationHeader } from '@/app/auth/server-auth-header';
import { UiLoading } from '@/app/components/shared/ui-loading';
import { Customers } from '@/features/customers/components/customers';
import { CUSTOMER_READ_PERMISSION } from '@/features/customers/interfaces/customer-contract';

export const metadata: Metadata = {
  title: 'مدیریت کاربران',
  description: 'جست‌وجو و مشاهده مشتریان ثبت‌نام‌شده',
};

export const dynamic = 'force-dynamic';

// مجوز نشست هر درخواست را پیش از فعال‌شدن دریافت داده به Feature منتقل می‌کند.
export default async function CustomersPage() {
  const requestHeaders = await headers();
  const current = decodeAuthenticationHeader(requestHeaders.get(AUTH_STATE_HEADER));
  const serverAuthorized =
    current?.authorization.permissions.includes(CUSTOMER_READ_PERMISSION) ?? false;

  return (
    <Suspense fallback={<UiLoading message="در حال آماده‌سازی کاربران…" className="h-full" />}>
      <Customers serverAuthorized={serverAuthorized} />
    </Suspense>
  );
}
