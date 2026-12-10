import { Skeleton } from '@/components/shared';
import { UiButton, UiP, UiSpan } from '@/components/shared/ui';
import { useCheckoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { CustomerAddressCard } from '@/features/shared/components/customer-address-card';
import { useGetCustomerAddresses } from '@/features/shared/hooks/use-get-customer-addresses';
import { useEffect, useRef } from 'react';
import { showChangeCustomerAddressModal } from '../modals/change-customer-address-modal-controller';

export const DefaultAddress = () => {
  const addressesQuery = useGetCustomerAddresses();
  const shippingAddressId = useCheckoutStore((state) => state.shippingAddressId);
  const selectShippingAddress = useCheckoutStore((state) => state.selectShippingAddress);
  const initialSelectionHandled = useRef(false);
  const addresses = addressesQuery.data?.result ?? [];
  const defaultAddress =
    addressesQuery.data?.result.find((address) => address.isDefault) ?? undefined;
  const selectedAddress = addresses.find((address) => address.id === shippingAddressId);

  // آدرس پیش‌فرض را فقط برای ورود اولیه پیشنهاد می‌دهد و انتخاب حذف‌شده را بدون جایگزینی پاک می‌کند.
  useEffect(() => {
    if (!addressesQuery.isSuccess) return;

    if (shippingAddressId !== null && !selectedAddress) {
      initialSelectionHandled.current = true;
      selectShippingAddress(null);
      return;
    }

    if (initialSelectionHandled.current) return;
    initialSelectionHandled.current = true;
    if (shippingAddressId === null && defaultAddress) {
      selectShippingAddress(defaultAddress.id);
    }
  }, [
    addressesQuery.isSuccess,
    defaultAddress,
    selectedAddress,
    selectShippingAddress,
    shippingAddressId,
  ]);

  return (
    <div>
      {addressesQuery.isLoading ? (
        <div role="status" aria-live="polite" className="grid grid-cols-1 gap-5">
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

      {addressesQuery.isSuccess && addresses.length > 0 && selectedAddress ? (
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <UiSpan variant="style_5" className="">
            ارسال به آدرس انتخاب شده
          </UiSpan>
          <CustomerAddressCard
            address={selectedAddress}
            {...(addresses.length > 1
              ? { onChangeAddress: () => showChangeCustomerAddressModal(addresses) }
              : {})}
            showFullAddress
            canChangeAddress
          />
        </div>
      ) : null}
    </div>
  );
};
