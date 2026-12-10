'use client';

import { Seperator, StorefrontModalWrapper } from '@/components/shared';
import { UiButton, UiHeading, UiP } from '@/components/shared/ui';
import {
  customerAuthDestination,
  safeReturnDestination,
} from '@/features/customer-auth/customer-auth';

import {
  hideGuestShopCartModal,
  type GuestShopCartModalProps,
} from '@/features/products/product/components/modals/shopCart/guest-shop-cart-modal-controller';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

// پنجره ورود، focus اولیه، گردش keyboard و بازگشت focus را مدیریت می‌کند.
export function GuestShopCartModal({ returnTo }: GuestShopCartModalProps) {
  const router = useRouter();
  const contentRef = useRef<HTMLDivElement>(null);
  const loginButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    loginButtonRef.current?.focus();

    // گردش Tab را داخل محتوای Modal نگه می‌دارد چون Wrapper پکیج focus trap داخلی ندارد.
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

  // مقصد اختصاصی فراخوان یا URL جاری را پالایش می‌کند و پس از بستن Modal وارد Auth می‌شود.
  const goToLogin = () => {
    const safeReturnTo = safeReturnDestination(
      returnTo ?? `${window.location.pathname}${window.location.search}${window.location.hash}`,
    );
    hideGuestShopCartModal();
    router.replace(customerAuthDestination(safeReturnTo));
  };

  return (
    <StorefrontModalWrapper
      aria-labelledby="guest-shop-cart-title"
      aria-describedby="guest-shop-cart-description"
      contentContainerClassName="border-border bg-surface! text-foreground w-full max-w-md rounded-2xl border p-6 shadow-lg sm:p-8"
      onClose={hideGuestShopCartModal}
    >
      <div ref={contentRef} dir="rtl">
        <div className="flex items-start justify-between gap-4">
          <UiHeading id="guest-shop-cart-title" type="h2">
            ورود به حساب کاربری
          </UiHeading>
          <UiButton
            type="button"
            variant="style_2"
            size="icon"
            className="w-fit! shrink-0 text-xl"
            aria-label="بستن پنجره ورود"
            onClick={hideGuestShopCartModal}
          >
            ×
          </UiButton>
        </div>
        <Seperator />
        <UiP id="guest-shop-cart-description" className="text-muted mt-4 leading-7">
          برای استفاده از سبد خرید، ابتدا وارد حساب کاربری خود شوید.
        </UiP>
        <UiButton
          ref={loginButtonRef}
          type="button"
          size="medium"
          className="bg-nice-red mt-6 text-white"
          onClick={goToLogin}
        >
          ورود به سایت
        </UiButton>
      </div>
    </StorefrontModalWrapper>
  );
}
