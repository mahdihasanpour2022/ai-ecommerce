'use client';

import { useAuth } from '@/app/auth/auth-provider';
import { UiButton } from '@/app/components/shared/ui-button';
import { UiLoading } from '@/app/components/shared/ui-loading';
import { CustomerFilterPanel } from '@/features/customers/components/customer-filter-panel';
import { CustomerTable } from '@/features/customers/components/customer-table';
import { useCustomerFilters } from '@/features/customers/hooks/use-customer-filters';
import { useGetCustomers } from '@/features/customers/hooks/use-get-customers';
import {
  CUSTOMER_PAGE_SIZE,
  CUSTOMER_READ_PERMISSION,
} from '@/features/customers/interfaces/customer-contract';
import { useUrlPage } from '@/hooks/use-url-page';

// درخواست داده را تنها پس از تأیید هم‌زمان مجوز سرور و نشست جاری فعال می‌کند.
function AuthorizedCustomers() {
  const { page, setPage } = useUrlPage();
  const { filters, applyFilters, clearFilters } = useCustomerFilters();
  const {
    data: response,
    isError,
    isFetching,
    isPending,
    refetch,
  } = useGetCustomers({
    page,
    pageSize: CUSTOMER_PAGE_SIZE,
    filters,
  });
  const customers = response?.result;
  const hasActiveFilters = Object.keys(filters).length > 0;

  return (
    <section aria-labelledby="customers-title">
      <div className="mb-6 min-w-0">
        <h1 id="customers-title" className="text-foreground m-0 text-xl font-bold">
          مدیریت کاربران
        </h1>
        <p className="text-muted mt-1 mb-0 text-sm">جست‌وجو و مشاهده مشتریان</p>
      </div>

      <CustomerFilterPanel filters={filters} onApply={applyFilters} onClear={clearFilters} />

      {isPending ? (
        <UiLoading message="در حال دریافت کاربران…" className="min-h-48" />
      ) : isError || !customers || !response ? (
        <div className="bg-surface-subtle rounded-xl p-4" role="alert">
          <p className="text-foreground m-0">دریافت کاربران ناموفق بود.</p>
          <UiButton
            className="mt-3"
            variant="secondary"
            loading={isFetching}
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            {isFetching ? 'در حال تلاش…' : 'تلاش دوباره'}
          </UiButton>
        </div>
      ) : customers.length === 0 ? (
        <p className="bg-surface-subtle text-muted rounded-xl p-4" role="status">
          {hasActiveFilters
            ? 'کاربری مطابق فیلترهای انتخاب‌شده پیدا نشد.'
            : 'هنوز کاربری ثبت‌نام نکرده است.'}
        </p>
      ) : (
        <CustomerTable
          customers={customers}
          page={response.page}
          pageSize={response.pageSize}
          totalItems={response.totalItems}
          onPageChange={setPage}
        />
      )}
    </section>
  );
}

// دسترسی مستقیم بدون مجوز را پیش از اجرای hook دریافت داده متوقف می‌کند.
function ForbiddenCustomers() {
  return (
    <section
      className="grid min-h-64 place-items-center"
      role="alert"
      aria-labelledby="customers-forbidden-title"
    >
      <div className="border-border bg-surface-subtle max-w-lg rounded-xl border p-6 text-center">
        <h1 id="customers-forbidden-title" className="text-foreground m-0 text-xl font-bold">
          دسترسی مجاز نیست
        </h1>
        <p className="text-muted mt-3 mb-0 leading-8">شما مجوز مشاهده کاربران را ندارید.</p>
      </div>
    </section>
  );
}

// مجوز تزریق‌شده در render سرور را با وضعیت احراز هویت کلاینت تطبیق می‌دهد.
export function Customers({ serverAuthorized }: Readonly<{ serverAuthorized: boolean }>) {
  const { state } = useAuth();
  if (
    !serverAuthorized ||
    state.phase !== 'authenticated' ||
    !state.current.authorization.permissions.includes(CUSTOMER_READ_PERMISSION)
  ) {
    return <ForbiddenCustomers />;
  }

  return <AuthorizedCustomers />;
}
