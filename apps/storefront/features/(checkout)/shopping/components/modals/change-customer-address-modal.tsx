'use client';

import { Seperator, StorefrontModalWrapper } from '@/components/shared';
import { UiButton, UiHeading, UiP } from '@/components/shared/ui';
import { useSetDefaultCustomerAddress } from '@/features/(profile)/address/hooks/use-set-default-customer-address';
import { CustomerAddressCard } from '@/features/shared/components/customer-address-card';
import { useEffect, useRef } from 'react';
import {
  hideChangeCustomerAddressModal,
  type ChangeCustomerAddressModalProps,
} from './change-customer-address-modal-controller';

// انتخاب آدرس را تک‌درخواستی نگه می‌دارد و فقط پس از تازه‌شدن فهرست، مودال را می‌بندد.
export function ChangeCustomerAddressModal({ addresses }: ChangeCustomerAddressModalProps) {
  const setDefaultAddress = useSetDefaultCustomerAddress();
  const contentRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const selectionPending = setDefaultAddress.isPending;

  // فوکوس را داخل مودال نگه می‌دارد و پس از بسته‌شدن به دکمه تغییر آدرس بازمی‌گرداند.
  useEffect(() => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const trapKeyboardFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusableElements = contentRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement?.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    };

    document.addEventListener('keydown', trapKeyboardFocus);
    return () => {
      document.removeEventListener('keydown', trapKeyboardFocus);
      triggerRef.current?.focus();
    };
  }, []);

  // هنگام ثبت انتخاب، خروج از مودال و ایجاد درخواست هم‌زمان را متوقف می‌کند.
  const closeModal = () => {
    if (!selectionPending) hideChangeCustomerAddressModal();
  };

  // آدرس انتخاب‌شده را پیش‌فرض می‌کند و خطا را برای تلاش مجدد در همان مودال نگه می‌دارد.
  const selectAddress = async (addressId: string) => {
    if (selectionPending) return;
    try {
      await setDefaultAddress.mutateAsync(addressId);
      hideChangeCustomerAddressModal();
    } catch {
      // پیام امن خطا در hook نمایش داده می‌شود و مودال برای تلاش مجدد باز می‌ماند.
    }
  };

  // ارتفاع محدود و زنجیرهٔ flex اجازه می‌دهد فقط فهرست آدرس‌ها اسکرول شود و سربرگ ثابت بماند.
  return (
    <StorefrontModalWrapper
      role="dialog"
      aria-labelledby="change-customer-address-title"
      aria-describedby="change-customer-address-description"

      contentContainerClassName="border-border bg-surface! text-foreground flex h-4/6 w-full max-w-2xl flex-col overflow-hidden! rounded-t-2xl border p-5 shadow-lg sm:rounded-2xl sm:p-6 border"

      closeOnEscape={!selectionPending}
      onClose={closeModal}
    >
      <div
        ref={contentRef}
        dir="rtl"
        className="flex h-full min-h-0 flex-col"
        aria-busy={selectionPending || undefined}
      >
        <div className="flex shrink-0 items-start justify-between gap-4">
          <UiHeading
            id="change-customer-address-title"
            type="h1"
            className="border-nice-red text-foreground/70 border-b-2 pb-2 text-sm whitespace-normal! sm:text-base"
          >
            انتخاب آدرس ارسال
          </UiHeading>
          <UiButton
            ref={closeButtonRef}
            type="button"
            variant="style_2"
            size="icon"
            className="hover:bg-foreground/10 focus-visible:outline-nice-red h-6! w-6! shrink-0 rounded-lg text-xl focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-wait aria-disabled:opacity-50"
            aria-label="بستن پنجره انتخاب آدرس"
            aria-disabled={selectionPending}
            onClick={closeModal}
          >
            ×
          </UiButton>
        </div>
        <Seperator className="shrink-0" />

        <UiP
          id="change-customer-address-description"
          className="text-muted shrink-0 leading-7 md:mt-2"
        >
          برای تغییر آدرس پیش‌فرض جهت ارسال، یکی از آدرس‌های خودتان را لیست زیر انتخاب کنید.
        </UiP>

        <div className="border-foreground/5 mt-5 flex min-h-0 w-full flex-1 flex-col gap-4 overflow-y-auto overscroll-contain border-t pt-2">
          {addresses.map((address) => (
            <CustomerAddressCard
              key={address.id}
              address={address}
              defaultSelectionPending={selectionPending}
              onSelectDefault={(addressId) => void selectAddress(addressId)}
              showFullAddress
            />
          ))}
        </div>
      </div>
    </StorefrontModalWrapper>
  );
}
