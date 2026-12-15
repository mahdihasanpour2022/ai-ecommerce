'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { UiButton } from '@/app/components/shared/ui-button';
import { UiForm } from '@/app/components/shared/ui-form';
import { UiModal } from '@/app/components/shared/ui-modal';
import type { AdminAccessFormValues } from '@/features/access-management/schemas/admin-access-schema';
import { adminAccessSchema } from '@/features/access-management/schemas/admin-access-schema';

interface CreateAdminAccessModalProps {
  readonly open: boolean;
  readonly pending: boolean;
  readonly onCancel: () => void;
  readonly onSubmit: (values: AdminAccessFormValues) => Promise<void>;
}

export function CreateAdminAccessModal({
  open,
  pending,
  onCancel,
  onSubmit,
}: CreateAdminAccessModalProps) {
  const {
    handleSubmit,
    register,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdminAccessFormValues>({
    resolver: zodResolver(adminAccessSchema),
    defaultValues: { mobile: '' },
    mode: 'onSubmit',
    shouldFocusError: true,
  });
  const submitting = pending || isSubmitting;

  useEffect(() => {
    if (open) reset({ mobile: '' });
  }, [open, reset]);

  const close = () => {
    if (submitting) return;
    reset();
    onCancel();
  };

  return (
    <UiModal.Root
      open={open}
      title="ایجاد دسترسی ادمین"
      closable={!submitting}
      keyboard={!submitting}
      mask={{ closable: !submitting }}
      onCancel={close}
      afterOpenChange={(isOpen) => {
        if (!isOpen) reset();
      }}
    >
      <UiForm.Root onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
        <UiForm.Field>
          <UiForm.Label htmlFor="admin-access-mobile">شماره موبایل</UiForm.Label>
          <UiForm.TextInput
            id="admin-access-mobile"
            dir="ltr"
            inputMode="tel"
            autoComplete="tel"
            placeholder="09123456789"
            disabled={submitting}
            aria-invalid={errors.mobile ? 'true' : 'false'}
            aria-describedby={errors.mobile ? 'admin-access-mobile-error' : undefined}
            {...register('mobile')}
          />
          {errors.mobile ? (
            <UiForm.Error id="admin-access-mobile-error">{errors.mobile.message}</UiForm.Error>
          ) : null}
        </UiForm.Field>
        <UiForm.Actions className="mt-6">
          <UiButton type="button" variant="secondary" disabled={submitting} onClick={close}>
            انصراف
          </UiButton>
          <UiButton type="submit" loading={submitting}>
            {submitting ? 'در حال ایجاد…' : 'ایجاد دسترسی'}
          </UiButton>
        </UiForm.Actions>
      </UiForm.Root>
    </UiModal.Root>
  );
}
