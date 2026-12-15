'use client';

import { UiButton } from '@/app/components/shared/ui-button';
import { UiModal } from '@/app/components/shared/ui-modal';
import type { AdminAccess } from '@/features/access-management/interfaces/admin-access-contract';

interface RevokeAdminAccessModalProps {
  readonly access: AdminAccess | null;
  readonly pending: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function RevokeAdminAccessModal({
  access,
  pending,
  onCancel,
  onConfirm,
}: RevokeAdminAccessModalProps) {
  return (
    <UiModal.Root
      open={access !== null}
      title="لغو دسترسی ادمین"
      closable={!pending}
      keyboard={!pending}
      mask={{ closable: !pending }}
      onCancel={onCancel}
    >
      <p className="m-0 leading-8 text-foreground">
        دسترسی شماره <bdi dir="ltr">{access?.mobile}</bdi> لغو و نشست‌های فعال آن بسته شود؟
      </p>
      <p className="mb-0 mt-2 text-sm leading-7 text-muted">
        این هویت حذف نمی‌شود و در آینده می‌توان دسترسی آن را دوباره فعال کرد.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <UiButton variant="secondary" disabled={pending} onClick={onCancel}>
          انصراف
        </UiButton>
        <UiButton variant="dangerSubtle" loading={pending} onClick={onConfirm}>
          {pending ? 'در حال لغو…' : 'لغو دسترسی'}
        </UiButton>
      </div>
    </UiModal.Root>
  );
}
