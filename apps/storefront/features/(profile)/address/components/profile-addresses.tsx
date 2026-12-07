'use client';

import { UiButton } from '@/components/shared/ui';
import { useIsMutating } from '@tanstack/react-query';
import { useGetCustomerAddresses } from '../hooks/use-get-customer-addresses';
import type { CustomerAddress } from '../interfaces/customer-address';
import { addressMutationKeys } from '../queries/address-query';
import {
  showCreateCustomerAddressModal,
  showEditCustomerAddressModal,
} from './customer-address-modal-controller';
import { showDeleteCustomerAddressModal } from './delete-customer-address-modal-controller';

// اطلاعات ضروری آدرس را بدون شکستن چیدمان موبایل و با کنترل ویرایش قابل دسترس نمایش می‌دهد.
function CustomerAddressCard({ address }: { readonly address: CustomerAddress }) {
  return (
    <article className="border-border bg-surface flex min-w-0 flex-col gap-4 rounded-2xl border p-4 shadow-sm sm:p-5">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <h2 className="text-foreground min-w-0 text-base font-bold wrap-break-word sm:text-lg">
          {address.title}
        </h2>
        <UiButton
          type="button"
          variant="style_2"
          size="icon"
          className="text-nice-red hover:bg-nice-red/10 focus-visible:outline-nice-red w-fit! shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={`حذف آدرس ${address.title}`}
          onClick={() => showDeleteCustomerAddressModal(address)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v5m4-5v5"
            />
          </svg>
        </UiButton>
      </div>

      <dl className="text-foreground/70 grid min-w-0 gap-3 text-sm leading-7">
        <div className="flex min-w-0 flex-wrap gap-x-2">
          <dt className="font-semibold">استان و شهر:</dt>
          <dd className="min-w-0 wrap-break-word">
            {address.provinceName}، {address.cityName}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-semibold">نشانی:</dt>
          <dd className="wrap-break-word">{address.addressLine}</dd>
        </div>
        <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-1">
          <div className="flex gap-2">
            <dt className="font-semibold">پلاک:</dt>
            <dd>{address.plaque}</dd>
          </div>
          {address.unit ? (
            <div className="flex gap-2">
              <dt className="font-semibold">واحد:</dt>
              <dd>{address.unit}</dd>
            </div>
          ) : null}
          <div className="flex min-w-0 gap-2">
            <dt className="shrink-0 font-semibold">کدپستی:</dt>
            <dd dir="ltr" className="min-w-0 break-all">
              {address.postalCode}
            </dd>
          </div>
        </div>
      </dl>

      <UiButton
        type="button"
        variant="style_10"
        size="medium"
        className="mt-auto min-h-11 w-full! sm:w-fit!"
        aria-label={`ویرایش آدرس ${address.title}`}
        onClick={() => showEditCustomerAddressModal(address)}
      >
        ویرایش آدرس
      </UiButton>
    </article>
  );
}

// وضعیت‌های دریافت فهرست را مستقل نمایش می‌دهد و ثبت را فقط تا سقف سه آدرس فعال نگه می‌دارد.
export const ProfileAddresses = () => {
  const addressesQuery = useGetCustomerAddresses();
  const createRequestCount = useIsMutating({ mutationKey: addressMutationKeys.create() });
  const addresses = addressesQuery.data?.result ?? [];
  const addressLimitReached = addresses.length >= 3;
  const createPending = createRequestCount > 0;

  return (
    <section className="flex min-w-0 flex-col gap-5" aria-labelledby="customer-addresses-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 id="customer-addresses-title" className="text-foreground text-xl font-bold sm:text-2xl">
          آدرس‌های من
        </h1>
        <UiButton
          type="button"
          size="medium"
          className="w-full! sm:w-fit!"
          disabled={addressLimitReached || createPending}
          loading={createPending}
          onClick={showCreateCustomerAddressModal}
        >
          ثبت آدرس جدید
        </UiButton>
      </div>

      {addressesQuery.isLoading ? (
        <div role="status" aria-live="polite" className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <span className="sr-only">در حال دریافت آدرس‌ها</span>
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="border-border bg-surface h-56 animate-pulse rounded-2xl border"
            />
          ))}
        </div>
      ) : null}

      {addressesQuery.isError ? (
        <div
          role="alert"
          className="border-border bg-surface flex flex-col items-center gap-3 rounded-2xl border p-6 text-center"
        >
          <p className="text-foreground font-semibold">دریافت آدرس‌ها ناموفق بود.</p>
          <p className="text-foreground/60 text-sm">{addressesQuery.error.message}</p>
          <UiButton
            type="button"
            variant="style_10"
            size="medium"
            className="min-h-11 w-full! sm:w-fit!"
            onClick={() => void addressesQuery.refetch()}
          >
            تلاش دوباره
          </UiButton>
        </div>
      ) : null}

      {addressesQuery.isSuccess && addresses.length === 0 ? (
        <div className="border-border bg-surface rounded-2xl border p-8 text-center sm:p-12">
          <p className="text-foreground font-semibold">هنوز آدرسی ثبت نکرده‌اید.</p>
          <p className="text-foreground/60 mt-2 text-sm">
            برای ثبت اولین آدرس از دکمه «ثبت آدرس جدید» استفاده کنید.
          </p>
        </div>
      ) : null}

      {addressesQuery.isSuccess && addresses.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          {addresses.map((address) => (
            <CustomerAddressCard key={address.id} address={address} />
          ))}
        </div>
      ) : null}
    </section>
  );
};
