'use client';

import { UiButton, UiHeading, UiP } from '@/components/shared/ui';
import { useEffect, useRef } from 'react';
import { ModalWrapper } from 'reoverlay';
import { useDeleteCustomerAddress } from '../hooks/use-delete-customer-address';
import {
  hideDeleteCustomerAddressModal,
  type DeleteCustomerAddressModalProps,
} from './delete-customer-address-modal-controller';

// تأیید حذف را تک‌درخواستی نگه می‌دارد و فقط پس از موفقیت مودال را می‌بندد.
export function DeleteCustomerAddressModal({ address }: DeleteCustomerAddressModalProps) {
  const deleteAddress = useDeleteCustomerAddress();
  const contentRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const deletionPending = deleteAddress.isPending;

  // focus را داخل مودال نگه می‌دارد و پس از بسته‌شدن به آیکن حذف بازمی‌گرداند.
  useEffect(() => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cancelButtonRef.current?.focus();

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

  // در زمان درخواست، خروج از مودال و ایجاد درخواست حذف دوم را متوقف می‌کند.
  const closeModal = () => {
    if (!deletionPending) hideDeleteCustomerAddressModal();
  };

  // پس از تکمیل حذف و invalidation فهرست، مودال را می‌بندد؛ خطا مسیر تلاش مجدد را حفظ می‌کند.
  const confirmDeletion = async () => {
    if (deletionPending) return;
    try {
      await deleteAddress.mutateAsync(address.id);
      hideDeleteCustomerAddressModal();
    } catch {
      // خطا در hook به‌صورت Toast اعلام می‌شود و مودال برای تلاش مجدد باز می‌ماند.
    }
  };

  return (
    <ModalWrapper
      role="alertdialog"
      aria-labelledby="delete-customer-address-title"
      aria-describedby="delete-customer-address-description"
      animation="zoom"
      wrapperClassName="p-4 sm:p-6"
      contentContainerClassName="border-border bg-surface! text-foreground w-full max-w-lg rounded-2xl border p-5 shadow-lg sm:p-6"
      closeOnEscape={!deletionPending}
      onClose={closeModal}
    >
      <div ref={contentRef} dir="rtl" aria-busy={deletionPending || undefined}>
        <UiHeading
          id="delete-customer-address-title"
          type="h2"
          className="whitespace-normal! text-base sm:text-lg"
        >
          حذف آدرس ({address.title})
        </UiHeading>
        <UiP id="delete-customer-address-description" className="text-muted mt-4 leading-7">
          آیا از حذف آدرس مطمئن هستید؟
        </UiP>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <UiButton
            ref={cancelButtonRef}
            type="button"
            variant="style_10"
            size="medium"
            className="w-full!"
            disabled={deletionPending}
            onClick={closeModal}
          >
            انصراف
          </UiButton>
          <UiButton
            type="button"
            variant="style_5"
            size="medium"
            className="bg-nice-red w-full! text-white"
            loading={deletionPending}
            onClick={() => void confirmDeletion()}
          >
            حذف آدرس
          </UiButton>
        </div>
      </div>
    </ModalWrapper>
  );
}
