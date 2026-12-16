'use client';

import { App } from 'antd';
import { useEffect } from 'react';

import { customerKeys } from '@/features/customers/hooks/query-keys/customer-keys';
import {
  CUSTOMER_PAGE_SIZE,
  type CustomersResponse,
} from '@/features/customers/interfaces/customer-contract';
import type { CustomerFilters } from '@/features/customers/interfaces/customer-filter';
import { useRQFetcher } from '@/hooks/rq_hooks/useRQFetcher';

interface GetCustomersParams {
  readonly page: number;
  readonly pageSize: typeof CUSTOMER_PAGE_SIZE;
  readonly filters?: CustomerFilters;
}

// دریافت فهرست را با Query Key کامل و پیام خطای امن زیرساخت مشترک انجام می‌دهد.
export function useGetCustomers({ page, pageSize, filters = {} }: GetCustomersParams) {
  const { message } = App.useApp();
  const response = useRQFetcher<CustomersResponse>({
    queryKey: customerKeys.list({ page, pageSize, filters }),
    url: '/admin/customers',
    axiosConfig: {
      params: { page, pageSize, ...filters },
    },
    staleTime: 5000,
    gcTime: 5000,
  });

  const { error } = response;
  useEffect(() => {
    if (error && error.kind !== 'canceled') {
      void message.error({
        key: 'customers-load-error',
        content: error.message,
      });
    }
  }, [error, message]);

  return response;
}
