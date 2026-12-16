import { ApiProperty } from '@nestjs/swagger';

import { normalizeIranianMobile } from '../otp/iranian-mobile.js';
import { CustomerManagementError } from './customer-management.errors.js';

export const CUSTOMER_LIST_PAGE_SIZE = 10;
const MAX_DATABASE_INTEGER = 2_147_483_647;
const CUSTOMER_LIST_QUERY_KEYS = new Set([
  'page',
  'pageSize',
  'firstName',
  'lastName',
  'mobile',
]);

export interface CustomerListQuery {
  readonly page: number;
  readonly pageSize: typeof CUSTOMER_LIST_PAGE_SIZE;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly mobile?: string;
}

export type CustomerAccountStatus = 'ACTIVE' | 'DISABLED';

export class CustomerSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ type: String, minLength: 1, maxLength: 50 })
  firstName!: string;

  @ApiProperty({ type: String, minLength: 1, maxLength: 50 })
  lastName!: string;

  @ApiProperty({ type: String, pattern: '^\\+989\\d{9}$', example: '+989121234567' })
  mobile!: string;

  @ApiProperty({ enum: ['ACTIVE', 'DISABLED'] })
  accountStatus!: CustomerAccountStatus;

  @ApiProperty({ type: Number, minimum: 0 })
  orderCount!: number;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  lastLoginAt!: string | null;
}

export class CustomerListResponseDto {
  @ApiProperty({ type: () => CustomerSummaryDto, isArray: true, maxItems: CUSTOMER_LIST_PAGE_SIZE })
  items!: CustomerSummaryDto[];

  @ApiProperty({ type: Number, minimum: 1 })
  page!: number;

  @ApiProperty({ type: Number, enum: [CUSTOMER_LIST_PAGE_SIZE], default: CUSTOMER_LIST_PAGE_SIZE })
  pageSize!: typeof CUSTOMER_LIST_PAGE_SIZE;

  @ApiProperty({ type: Number, minimum: 0 })
  totalItems!: number;

  @ApiProperty({ type: Number, minimum: 0 })
  totalPages!: number;
}

// پارامترهای فهرست را whitelist و پیش از ورود به Prisma به شکل canonical تبدیل می‌کند.
export function parseCustomerListQuery(query: unknown): CustomerListQuery {
  if (query === null || Array.isArray(query) || typeof query !== 'object') fail(['query']);
  const record = query as Record<string, unknown>;
  if (!Object.keys(record).every((key) => CUSTOMER_LIST_QUERY_KEYS.has(key))) fail(['query']);

  const page = parsePage(record.page);
  const pageSize = parsePageSize(record.pageSize);
  if ((page - 1) * pageSize > MAX_DATABASE_INTEGER) fail(['page']);

  const firstName = parseNameFilter(record.firstName, 'firstName');
  const lastName = parseNameFilter(record.lastName, 'lastName');
  const mobile = parseMobileFilter(record.mobile);
  return {
    page,
    pageSize,
    ...(firstName === undefined ? {} : { firstName }),
    ...(lastName === undefined ? {} : { lastName }),
    ...(mobile === undefined ? {} : { mobile }),
  };
}

function parsePage(value: unknown): number {
  if (value === undefined) return 1;
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value)) fail(['page']);
  const page = Number(value);
  if (!Number.isSafeInteger(page)) fail(['page']);
  return page;
}

function parsePageSize(value: unknown): typeof CUSTOMER_LIST_PAGE_SIZE {
  if (value === undefined || value === String(CUSTOMER_LIST_PAGE_SIZE)) {
    return CUSTOMER_LIST_PAGE_SIZE;
  }
  fail(['pageSize']);
}

// نام جست‌وجو را طبق قرارداد NFC و فاصله‌های آن را یکدست می‌کند.
function parseNameFilter(
  value: unknown,
  field: 'firstName' | 'lastName',
): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') fail([field]);
  const normalized = value.normalize('NFC').trim().replace(/\s+/gu, ' ');
  const length = Array.from(normalized).length;
  if (length < 1 || length > 50) fail([field]);
  return normalized;
}

// موبایل را با helper مرجع به فرمت قابل تطبیق دقیق تبدیل می‌کند.
function parseMobileFilter(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') fail(['mobile']);
  const mobile = normalizeIranianMobile(value);
  if (mobile === null) fail(['mobile']);
  return mobile;
}

function fail(details: readonly string[]): never {
  throw new CustomerManagementError(details);
}
