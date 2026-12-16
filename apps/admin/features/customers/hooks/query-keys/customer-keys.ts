import type { CustomerFilters } from '@/features/customers/interfaces/customer-filter';
import { CUSTOMER_PAGE_SIZE } from '@/features/customers/interfaces/customer-contract';

interface CustomerListKeyParams {
  readonly page: number;
  readonly pageSize: typeof CUSTOMER_PAGE_SIZE;
  readonly filters?: CustomerFilters;
}

export const customerKeys = {
  all: ['customers'] as const,
  lists: ['customers', 'list'] as const,
  list: ({ page, pageSize, filters = {} }: CustomerListKeyParams) =>
    ['customers', 'list', { page, pageSize, filters }] as const,
} as const;
