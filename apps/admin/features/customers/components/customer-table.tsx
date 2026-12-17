'use client';

import type { TableColumnsType } from 'antd';
import { Table } from 'antd';

import type {
  CustomerAccountStatus,
  CustomerSummary,
} from '@/features/customers/interfaces/customer-contract';
import { formatCustomerMobile } from '@/features/customers/utils/format-customer-mobile';
import { formatPersianDateTime } from '@/utils/date-time';
import { formatPersianInteger } from '@/utils/number';

interface CustomerTableProps {
  readonly customers: readonly CustomerSummary[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly onPageChange: (page: number) => void;
}

const ACCOUNT_STATUS_LABELS: Readonly<Record<CustomerAccountStatus, string>> = {
  ACTIVE: 'فعال',
  DISABLED: 'غیرفعال',
};

// وضعیت حساب را با متن صریح و رنگ سازگار با هر دو پوسته نمایش می‌دهد.
function CustomerAccountStatusBadge({ status }: Readonly<{ status: CustomerAccountStatus }>) {
  const active = status === 'ACTIVE';

  return (
    <span
      className={
        active
          ? 'inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
          : 'inline-flex rounded-full border border-red-200 bg-red-50 px-2 py-1 text-xs font-bold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
      }
    >
      {ACCOUNT_STATUS_LABELS[status]}
    </span>
  );
}

// مقدار صفر را بدون ابهام و سایر تعدادها را با رقم فارسی نمایش می‌دهد.
function formatOrderCount(orderCount: number): string {
  return orderCount === 0 ? 'بدون سفارش' : `${formatPersianInteger(orderCount)} سفارش`;
}

// جدول فقط داده‌های قرارداد مشتری را با شماره ردیف سراسری و صفحه‌بندی Backend ارائه می‌کند.
export function CustomerTable({
  customers,
  page,
  pageSize,
  totalItems,
  onPageChange,
}: CustomerTableProps) {
  const columns: TableColumnsType<CustomerSummary> = [
    {
      title: 'ردیف',
      key: 'rowNumber',
      align: 'center',
      width: 72,
      render: (_value, _customer, index) => (
        <span className="text-foreground">
          {formatPersianInteger((page - 1) * pageSize + index + 1)}
        </span>
      ),
    },
    {
      title: 'نام و نام خانوادگی',
      key: 'fullName',
      render: (_value, customer) => (
        <span className="text-foreground whitespace-nowrap font-semibold">
          {customer.firstName} {customer.lastName}
        </span>
      ),
    },
    {
      title: 'موبایل',
      dataIndex: 'mobile',
      key: 'mobile',
      render: (mobile: string) => (
        <bdi className="text-foreground whitespace-nowrap" dir="ltr">
          {formatCustomerMobile(mobile)}
        </bdi>
      ),
    },
    {
      title: 'وضعیت حساب',
      dataIndex: 'accountStatus',
      key: 'accountStatus',
      align: 'center',
      render: (status: CustomerAccountStatus) => <CustomerAccountStatusBadge status={status} />,
    },
    {
      title: 'تعداد سفارش‌ها',
      dataIndex: 'orderCount',
      key: 'orderCount',
      align: 'center',
      render: (orderCount: number) => (
        <span className="text-foreground whitespace-nowrap">{formatOrderCount(orderCount)}</span>
      ),
    },
    {
      title: 'تاریخ ثبت‌نام',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (createdAt: string) => (
        <time className="text-foreground whitespace-nowrap" dateTime={createdAt}>
          {formatPersianDateTime(createdAt)}
        </time>
      ),
    },
    {
      title: 'آخرین ورود',
      dataIndex: 'lastLoginAt',
      key: 'lastLoginAt',
      render: (lastLoginAt: string | null) =>
        lastLoginAt ? (
          <time className="text-foreground whitespace-nowrap" dateTime={lastLoginAt}>
            {formatPersianDateTime(lastLoginAt)}
          </time>
        ) : (
          <span className="text-muted" aria-label="بدون سابقه ورود">
            —
          </span>
        ),
    },
  ];

  return (
    <div
      className="border-border bg-surface shadow-panel max-w-full overflow-x-auto rounded-xl border"
      role="region"
      aria-label="جدول کاربران"
      tabIndex={0}
    >
      <Table<CustomerSummary>
        bordered
        columns={columns}
        dataSource={[...customers]}
        rowKey="id"
        scroll={{ x: 'max-content' }}
        size="small"
        pagination={{
          current: page,
          pageSize,
          total: totalItems,
          showSizeChanger: false,
          showTotal: (total) => `${formatPersianInteger(total)} کاربر`,
          onChange: onPageChange,
        }}
      />
    </div>
  );
}
