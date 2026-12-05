'use client';

import { Seperator } from '@/components/shared';
import { UiButton, UiHeading, UiP } from '@/components/shared/ui';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { hideLogoutConfirmationModal } from '@/features/customer-auth/components/modals/logout-confirmation/logout-confirmation-modal-controller';
import { useLogoutCustomer } from '@/features/customer-auth/use-customer-auth';
import { useEffect, useRef } from 'react';
import { ModalWrapper } from 'reoverlay';

export function LogoutConfirmationModal() {
  const status = useCustomerAuthStore((state) => state.status);
  const logoutCustomer = useLogoutCustomer();
  const contentRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const submissionPending = logoutCustomer.isPending;

  useEffect(() => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cancelButtonRef.current?.focus();

    const trapKeyboardFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusableElements = contentRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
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

  useEffect(() => {
    if (status !== 'authenticated') hideLogoutConfirmationModal();
  }, [status]);

  const closeModal = () => {
    if (!submissionPending) hideLogoutConfirmationModal();
  };

  const confirmLogout = () => {
    if (submissionPending) return;
    logoutCustomer.mutate(undefined, { onSuccess: hideLogoutConfirmationModal });
  };

  return (
    <ModalWrapper
      role="alertdialog"
      aria-labelledby="logout-confirmation-title"
      aria-describedby="logout-confirmation-description"
      animation="zoom"
      wrapperClassName="p-4 sm:p-6"
      contentContainerClassName="border-border bg-surface! text-foreground w-full max-w-lg rounded-2xl border p-5 shadow-lg sm:p-6"
      closeOnEscape={!submissionPending}
      onClose={closeModal}
    >
      <div ref={contentRef} dir="rtl" aria-busy={submissionPending || undefined}>
        <div className="flex items-start justify-between gap-4">
          <UiHeading
            id="logout-confirmation-title"
            type="h2"
            className="whitespace-normal! text-base sm:text-lg"
          >
            از حساب کاربری خارج می‌شوید؟
          </UiHeading>
          <UiButton
            type="button"
            variant="style_2"
            size="icon"
            className="hover:bg-foreground/10 focus-visible:outline-nice-red w-fit! shrink-0 rounded-lg text-xl focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-label="بستن پنجره خروج از حساب کاربری"
            disabled={submissionPending}
            onClick={closeModal}
          >
            ×
          </UiButton>
        </div>
<Seperator />
        <UiP
          id="logout-confirmation-description"
          className="text-muted mt-4 leading-7"
        >
          با خروج از حساب کاربری، به سبد خرید فعلی‌تان دسترسی نخواهید داشت. هروقت بخواهید
          می‌توانید مجددا وارد شوید و خریدتان را ادامه دهید.
        </UiP>

        {logoutCustomer.error ? (
          <p
            id="logout-confirmation-error"
            role="alert"
            className="border-nice-red/30 bg-nice-red/10 text-nice-red mt-4 rounded-xl border px-4 py-3 text-sm leading-6"
          >
            {logoutCustomer.error.message}
          </p>
        ) : null}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <UiButton
            ref={cancelButtonRef}
            type="button"
            variant="style_10"
            size="medium"
            className="w-full!"
            disabled={submissionPending}
            onClick={closeModal}
          >
            انصراف
          </UiButton>
          <UiButton
            type="button"
            variant="style_5"
            size="medium"
            className="bg-nice-red w-full! text-white"
            loading={submissionPending}
            aria-describedby={logoutCustomer.error ? 'logout-confirmation-error' : undefined}
            onClick={confirmLogout}
          >
            خروج از حساب
          </UiButton>
        </div>
      </div>
    </ModalWrapper>
  );
}
