'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import type { CustomerFilters } from '@/features/customers/interfaces/customer-filter';
import { CUSTOMER_FILTER_PARAMETER_NAMES } from '@/features/customers/interfaces/customer-filter';
import {
  customerFilterSchema,
  type CustomerFilterFormValues,
} from '@/features/customers/schemas/customer-filter-schema';

// هر پارامتر را مستقل اعتبارسنجی می‌کند تا مقدار نامعتبر وارد URL یا درخواست نشود.
export function parseCustomerFilters(
  searchParams: Pick<URLSearchParams, 'get'>,
): CustomerFilters {
  const firstName = customerFilterSchema.shape.firstName.safeParse(
    searchParams.get('firstName') ?? '',
  );
  const lastName = customerFilterSchema.shape.lastName.safeParse(
    searchParams.get('lastName') ?? '',
  );
  const mobile = customerFilterSchema.shape.mobile.safeParse(searchParams.get('mobile') ?? '');

  return {
    ...(firstName.success && firstName.data ? { firstName: firstName.data } : {}),
    ...(lastName.success && lastName.data ? { lastName: lastName.data } : {}),
    ...(mobile.success && mobile.data ? { mobile: mobile.data } : {}),
  };
}

// فقط queryهای متعلق به مشتری را جایگزین و صفحه را برای نتیجه جدید به ابتدا برمی‌گرداند.
export function useCustomerFilters() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const serialized = searchParams.toString();
  const filters = useMemo(() => parseCustomerFilters(new URLSearchParams(serialized)), [serialized]);

  const replaceFilters = useCallback(
    (nextFilters: CustomerFilters) => {
      const params = new URLSearchParams(serialized);
      for (const name of CUSTOMER_FILTER_PARAMETER_NAMES) params.delete(name);
      params.set('page', '1');
      for (const name of CUSTOMER_FILTER_PARAMETER_NAMES) {
        const value = nextFilters[name];
        if (value) params.set(name, value);
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, serialized],
  );

  const applyFilters = useCallback(
    (values: CustomerFilterFormValues) => {
      const parsed = customerFilterSchema.safeParse(values);
      if (parsed.success) replaceFilters(parsed.data);
    },
    [replaceFilters],
  );

  const clearFilters = useCallback(() => replaceFilters({}), [replaceFilters]);

  return { filters, applyFilters, clearFilters } as const;
}
