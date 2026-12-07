'use client';

import { UiButton, UiHeading } from '@/components/shared/ui';
import { useEffect, useRef } from 'react';
import { ModalWrapper } from 'reoverlay';
import { useCreateCustomerAddress } from '../hooks/use-create-customer-address';
import { useUpdateCustomerAddress } from '../hooks/use-update-customer-address';
import type { CustomerAddressInput, CustomerAddressUpdate } from '../interfaces/customer-address';
import {
  customerAddressCreateSchema,
  type CustomerAddressUpdateFormValues,
} from '../schemas/customer-address-schema';
import { CustomerAddressForm } from './customer-address-form';
import {
  hideCustomerAddressModal,
  type CustomerAddressModalProps,
} from './customer-address-modal-controller';

// خروجی schema ثبت را بدون property اختیاریِ undefined به قرارداد درخواست تبدیل می‌کند.
function toCreatePayload(values: CustomerAddressUpdateFormValues): CustomerAddressInput {
  const parsedValues = customerAddressCreateSchema.parse(values);

  return {
    title: parsedValues.title,
    provinceId: parsedValues.provinceId,
    cityId: parsedValues.cityId,
    addressLine: parsedValues.addressLine,
    plaque: parsedValues.plaque,
    postalCode: parsedValues.postalCode,
    ...(parsedValues.unit === undefined ? {} : { unit: parsedValues.unit }),
  };
}

// فقط فیلدهای تعریف‌شده را وارد payload ویرایش می‌کند تا معنای optional دقیق بماند.
function toUpdatePayload(values: CustomerAddressUpdateFormValues): CustomerAddressUpdate {
  return {
    ...(values.title === undefined ? {} : { title: values.title }),
    ...(values.provinceId === undefined ? {} : { provinceId: values.provinceId }),
    ...(values.cityId === undefined ? {} : { cityId: values.cityId }),
    ...(values.addressLine === undefined ? {} : { addressLine: values.addressLine }),
    ...(values.plaque === undefined ? {} : { plaque: values.plaque }),
    ...(values.postalCode === undefined ? {} : { postalCode: values.postalCode }),
    ...(values.unit === undefined ? {} : { unit: values.unit }),
  };
}

// مودال مشترک، چرخه ثبت و ویرایش را با حفظ داده‌های فرم در خطا مدیریت می‌کند.
export function CustomerAddressModal({ address }: CustomerAddressModalProps) {
  const createAddress = useCreateCustomerAddress();
  const updateAddress = useUpdateCustomerAddress();
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const pending = address ? updateAddress.isPending : createAddress.isPending;

  // focus را داخل مودال نگه می‌دارد و پس از بسته‌شدن به کنترل فراخوان بازمی‌گرداند.
  useEffect(() => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    contentRef.current
      ?.querySelector<HTMLElement>(
        'input:not(:disabled), textarea:not(:disabled), [role="combobox"]:not([aria-disabled="true"])',
      )
      ?.focus();

    const trapKeyboardFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusableElements = contentRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [role="combobox"]:not([aria-disabled="true"]), [tabindex]:not([tabindex="-1"])',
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

  // تنها پس از پاسخ موفق، مودال را می‌بندد؛ خطا توسط hook اعلام و داده‌های فرم حفظ می‌شوند.
  const submitAddress = async (values: CustomerAddressUpdateFormValues) => {
    try {
      if (address) {
        await updateAddress.mutateAsync({
          addressId: address.id,
          input: toUpdatePayload(values),
        });
      } else {
        await createAddress.mutateAsync(toCreatePayload(values));
      }
      hideCustomerAddressModal();
    } catch {
      // Toast خطا در hook نمایش داده می‌شود و مودال برای اصلاح یا تلاش دوباره باز می‌ماند.
    }
  };

  // هنگام درخواست فعال، بستن را متوقف می‌کند تا وضعیت ارسال از بین نرود.
  const closeModal = () => {
    if (!pending) hideCustomerAddressModal();
  };

  const title = address ? `ویرایش آدرس (${address.title})` : 'ثبت آدرس جدید';

  return (
    <ModalWrapper
      aria-labelledby="customer-address-modal-title"
      animation="zoom"
      wrapperClassName="p-4 sm:p-6"
      contentContainerClassName="border-border bg-surface! text-foreground max-h-screen w-full max-w-3xl overflow-y-auto rounded-2xl border p-4 shadow-lg sm:p-6"
      onClose={closeModal}
    >
      <div ref={contentRef} dir="rtl">
        <div className="mb-5 flex items-center justify-between gap-4">
          <UiHeading id="customer-address-modal-title" type="h2">
            {title}
          </UiHeading>
          <UiButton
            type="button"
            variant="style_2"
            size="icon"
            className="hover:bg-foreground/10 focus-visible:outline-brand w-fit! shrink-0 rounded-lg text-xl focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-label="بستن پنجره آدرس"
            disabled={pending}
            onClick={closeModal}
          >
            ×
          </UiButton>
        </div>
        <CustomerAddressForm
          {...(address === undefined ? {} : { address })}
          pending={pending}
          onSubmit={submitAddress}
        />
      </div>
    </ModalWrapper>
  );
}
