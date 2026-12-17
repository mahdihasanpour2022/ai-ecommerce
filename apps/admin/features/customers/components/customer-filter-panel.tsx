'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { UiButton } from '@/app/components/shared/ui-button';
import { UiForm } from '@/app/components/shared/ui-form';
import type { CustomerFilters } from '@/features/customers/interfaces/customer-filter';
import { CUSTOMER_FILTER_PARAMETER_NAMES } from '@/features/customers/interfaces/customer-filter';
import {
  customerFilterSchema,
  type CustomerFilterFormValues,
} from '@/features/customers/schemas/customer-filter-schema';
import { formatCustomerMobile } from '@/features/customers/utils/format-customer-mobile';

interface CustomerFilterPanelProps {
  readonly filters: CustomerFilters;
  readonly onApply: (values: CustomerFilterFormValues) => void;
  readonly onClear: () => void;
}

const FILTER_LABELS: Record<keyof CustomerFilters, string> = {
  mobile: 'موبایل',
  firstName: 'نام',
  lastName: 'نام خانوادگی',
};

// مقادیر canonical آدرس را برای نمایش و همگام‌سازی فرم آماده می‌کند.
function customerFilterFormValues(filters: CustomerFilters): CustomerFilterFormValues {
  return {
    mobile: formatCustomerMobile(filters.mobile ?? ''),
    firstName: filters.firstName ?? '',
    lastName: filters.lastName ?? '',
  };
}

// فرم دسترس‌پذیر را با فیلترهای URL همگام و وضعیت ناوبری را مدیریت می‌کند.
export function CustomerFilterPanel({ filters, onApply, onClear }: CustomerFilterPanelProps) {
  const [isApplying, startApplying] = useTransition();
  const [isClearing, startClearing] = useTransition();
  const displayValues = customerFilterFormValues(filters);
  const {
    handleSubmit,
    register,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFilterFormValues>({
    resolver: zodResolver(customerFilterSchema),
    defaultValues: displayValues,
    shouldFocusError: true,
  });
  // فقط مقادیر مؤثر URL را با برچسب قابل فهم به کاربر نشان می‌دهد.
  const activeFilters = CUSTOMER_FILTER_PARAMETER_NAMES.flatMap((name) => {
    const value = displayValues[name];
    return value ? [{ name, label: FILTER_LABELS[name], value }] : [];
  });
  const busy = isApplying || isClearing || isSubmitting;

  useEffect(() => reset(customerFilterFormValues(filters)), [filters, reset]);

  // ناوبری URL را داخل Transition نگه می‌دارد تا وضعیت انتظار برای کاربر قابل مشاهده باشد.
  function apply(values: CustomerFilterFormValues) {
    setValue('mobile', formatCustomerMobile(values.mobile));
    startApplying(() => onApply(values));
  }

  // فرم و queryهای مشتری را هم‌زمان پاک می‌کند تا رابط با URL همگام بماند.
  function clear() {
    reset(customerFilterFormValues({}));
    startClearing(onClear);
  }

  return (
    <section
      aria-labelledby="customer-filter-title"
      className="border-border bg-surface shadow-panel mb-6 min-w-0 rounded-2xl border p-4 sm:p-5"
    >
      <div className="mb-5 min-w-0">
        <h2 id="customer-filter-title" className="text-foreground text-base font-bold">
          فیلتر کاربران
        </h2>
        <p className="text-muted mt-1 text-sm">جست‌وجو بر اساس اطلاعات ثبت‌شده مشتری</p>
      </div>

      <UiForm.Root onSubmit={(event) => void handleSubmit(apply)(event)}>
        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
          <UiForm.Field>
            <UiForm.Label htmlFor="customer-filter-mobile">شماره موبایل</UiForm.Label>
            <UiForm.TextInput
              id="customer-filter-mobile"
              dir="ltr"
              inputMode="tel"
              autoComplete="off"
              maxLength={14}
              placeholder="موبایل را وارد کنید..."
              style={{ direction: 'rtl' }}
              className="placeholder:text-xs! placeholder:text-gray-400!"
              disabled={busy}
              aria-invalid={errors.mobile ? 'true' : 'false'}
              aria-describedby={errors.mobile ? 'customer-filter-mobile-error' : undefined}
              {...register('mobile')}
            />
            {errors.mobile ? (
              <UiForm.Error id="customer-filter-mobile-error">{errors.mobile.message}</UiForm.Error>
            ) : null}
          </UiForm.Field>

          <UiForm.Field>
            <UiForm.Label htmlFor="customer-filter-first-name">نام</UiForm.Label>
            <UiForm.TextInput
              id="customer-filter-first-name"
              autoComplete="off"
              maxLength={50}
              placeholder="نام را وارد کنید..."
              style={{ direction: 'rtl' }}
              className="placeholder:text-xs! placeholder:text-gray-400!"
              disabled={busy}
              aria-invalid={errors.firstName ? 'true' : 'false'}
              aria-describedby={errors.firstName ? 'customer-filter-first-name-error' : undefined}
              {...register('firstName')}
            />
            {errors.firstName ? (
              <UiForm.Error id="customer-filter-first-name-error">
                {errors.firstName.message}
              </UiForm.Error>
            ) : null}
          </UiForm.Field>

          <UiForm.Field>
            <UiForm.Label htmlFor="customer-filter-last-name">نام خانوادگی</UiForm.Label>
            <UiForm.TextInput
              id="customer-filter-last-name"
              autoComplete="off"
              maxLength={50}
              placeholder="نام خانوادگی را وارد کنید..."
              style={{ direction: 'rtl' }}
              className="placeholder:text-xs! placeholder:text-gray-400!"
              disabled={busy}
              aria-invalid={errors.lastName ? 'true' : 'false'}
              aria-describedby={errors.lastName ? 'customer-filter-last-name-error' : undefined}
              {...register('lastName')}
            />
            {errors.lastName ? (
              <UiForm.Error id="customer-filter-last-name-error">
                {errors.lastName.message}
              </UiForm.Error>
            ) : null}
          </UiForm.Field>
        </div>

        {activeFilters.length > 0 && (
          <div className="border-border min-w-0 border-t pt-4" aria-live="polite">
            <p className="text-foreground text-sm font-bold">فیلترهای فعال</p>
            <ul className="mt-2 flex min-w-0 flex-wrap gap-2">
              {activeFilters.map((filter) => (
                <li
                  key={filter.name}
                  className="border-border bg-surface-subtle text-foreground max-w-full rounded-lg border px-3 py-1.5 text-sm"
                >
                  <span className="font-bold">{filter.label}: </span>
                  <bdi className="wrap-break-word">{filter.value}</bdi>
                </li>
              ))}
            </ul>
          </div>
        )}

        <UiForm.Actions>
          <UiButton
            type="button"
            variant="secondary"
            loading={isClearing}
            disabled={busy}
            onClick={clear}
          >
            {isClearing ? 'در حال پاک‌کردن…' : 'پاک‌کردن'}
          </UiButton>
          <UiButton type="submit" loading={isApplying || isSubmitting} disabled={busy}>
            {isApplying || isSubmitting ? 'در حال اعمال…' : 'اعمال فیلتر'}
          </UiButton>
        </UiForm.Actions>
      </UiForm.Root>
    </section>
  );
}
