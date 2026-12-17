import type { PaginatedApiResponse } from '@/app/http/api-response';

export const CUSTOMER_PAGE_SIZE = 10;
export const CUSTOMER_READ_PERMISSION = 'customer.read';

export type CustomerAccountStatus = 'ACTIVE' | 'DISABLED';

export interface CustomerSummary {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly mobile: string;
  readonly accountStatus: CustomerAccountStatus;
  readonly orderCount: number;
  readonly createdAt: string;
  readonly lastLoginAt: string | null;
}

export type CustomersResponse = PaginatedApiResponse<readonly CustomerSummary[]>;
