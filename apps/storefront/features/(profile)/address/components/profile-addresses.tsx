'use client';

import { Seperator, Skeleton } from '@/components/shared';
import { UiButton, UiHeading, UiP, UiSpan } from '@/components/shared/ui';
import { useIsMutating } from '@tanstack/react-query';

import { useGetCustomerAddresses } from '@/features/shared/hooks/use-get-customer-addresses';
import { CustomerAddressCard } from '../../../shared/components/customer-address-card';
import { useSetDefaultCustomerAddress } from '../hooks/use-set-default-customer-address';
import { addressMutationKeys } from '../queries/address-query';
import { showCreateCustomerAddressModal } from './modals/customer-address-modal-controller';

// وضعیت‌های دریافت فهرست را مستقل نمایش می‌دهد و ثبت را فقط تا سقف سه آدرس فعال نگه می‌دارد.
export const ProfileAddresses = () => {
  const addressesQuery = useGetCustomerAddresses();
  const setDefaultAddress = useSetDefaultCustomerAddress();
  const createRequestCount = useIsMutating({ mutationKey: addressMutationKeys.create() });
  const addresses = addressesQuery.data?.result ?? [];
  const addressLimitReached = addresses.length >= 3;
  const createPending = createRequestCount > 0;

  return (
    <section
      className="flex min-w-0 flex-col gap-5"
      aria-labelledby="customer-addresses-title h-fit"
      aria-busy={setDefaultAddress.isPending || undefined}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <UiHeading
          id="customer-addresses-title"
          type="h2"
          variant="style_1"
          className="text-foreground border-nice-red border-b-2 pb-2 pl-2 text-lg! font-bold sm:text-2xl"
        >
          آدرس‌های من
        </UiHeading>
        <div className="flex flex-col items-end justify-start gap-0">
          <UiButton
            type="button"
            size="medium"
            variant="style_12"
            className="w-full! font-bold sm:w-fit!"
            disabled={addressLimitReached || createPending}
            loading={createPending}
            onClick={showCreateCustomerAddressModal}
          >
            ثبت آدرس جدید
          </UiButton>
          {addressLimitReached && (
            <UiSpan variant="style_6" className="pl-4">
              حداکثر 3 آدرس میتوانید ثبت کنید.
            </UiSpan>
          )}
        </div>
      </div>
      <Seperator />

      {addressesQuery.isLoading ? (
        <div role="status" aria-live="polite" className="grid grid-cols-1 gap-8">
          <UiSpan variant="style_1" className="sr-only">
            در حال دریافت آدرس‌ها
          </UiSpan>
          {Array.from({ length: 2 }, (_, index) => (
            <Skeleton className="h-32 w-full" key={`profile-address-loading-${index}`} />
          ))}
        </div>
      ) : null}

      {addressesQuery.isError ? (
        <div role="alert" className="bg-surface flex flex-col items-center gap-3 text-center">
          <UiP className="text-foreground font-semibold">دریافت آدرس‌ها ناموفق بود.</UiP>
          <UiP variant="style_7" className="text-foreground/60 text-sm">
            {addressesQuery.error.message}
          </UiP>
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
        <div className="pb-4 text-center">
          <UiP variant="style_5" className="text-foreground font-semibold">
            هنوز آدرسی ثبت نکرده‌اید.
          </UiP>
          <UiP variant="style_7" className="text-foreground/60 mt-2 text-sm">
            برای ثبت اولین آدرس از دکمه «ثبت آدرس جدید» استفاده کنید.
          </UiP>
        </div>
      ) : null}

      {addressesQuery.isSuccess && addresses.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="flex flex-col items-start justify-start gap-0">
            <UiSpan variant="style_1" className="">
              با کلیک روی هر ادرس ، آن ادرس بعنوان ادرس پیش فرض شما ثبت میشود.
            </UiSpan>
            <UiSpan variant="style_1" className="animate-pulse">
              {' '}
              ارسال ها به آدرس پیش فرض انجام خواهد شد.
            </UiSpan>
          </div>
          {addresses.map((address) => (
            <CustomerAddressCard
              key={address.id}
              address={address}
              defaultSelectionPending={setDefaultAddress.isPending}
              onSelectDefault={(addressId) => setDefaultAddress.mutate(addressId)}
              showActions
            />
          ))}
        </div>
      ) : null}
    </section>
  );
};
