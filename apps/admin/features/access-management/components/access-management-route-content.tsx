'use client';

import { App } from 'antd';
import { useState } from 'react';

import { useAuth } from '@/app/auth/auth-provider';
import { UiButton } from '@/app/components/shared/ui-button';
import { UiLoading } from '@/app/components/shared/ui-loading';
import { normalizeHttpFailure } from '@/app/http/http-client';
import { AdminAccessList } from '@/features/access-management/components/admin-access-list';
import { CreateAdminAccessModal } from '@/features/access-management/components/modals/create-admin-access-modal';
import { RevokeAdminAccessModal } from '@/features/access-management/components/modals/revoke-admin-access-modal';
import { useCreateAdminAccess } from '@/features/access-management/hooks/use-create-admin-access';
import { useGetAdminAccess } from '@/features/access-management/hooks/use-get-admin-access';
import { useRevokeAdminAccess } from '@/features/access-management/hooks/use-revoke-admin-access';
import {
  ADMIN_ACCESS_MANAGE_PERMISSION,
  type AdminAccess,
} from '@/features/access-management/interfaces/admin-access-contract';
import type { AdminAccessFormValues } from '@/features/access-management/schemas/admin-access-schema';

function ForbiddenAccessManagement() {
  return (
    <section className="grid min-h-64 place-items-center" role="alert" aria-labelledby="access-forbidden-title">
      <div className="max-w-lg rounded-xl border border-border bg-surface-subtle p-6 text-center">
        <h2 id="access-forbidden-title" className="m-0 text-xl font-bold text-foreground">
          دسترسی مجاز نیست
        </h2>
        <p className="mb-0 mt-3 leading-8 text-muted">
          شما مجوز مشاهده یا تغییر دسترسی‌های ادمین را ندارید.
        </p>
      </div>
    </section>
  );
}

function AuthorizedAccessManagement() {
  const { message } = App.useApp();
  const accesses = useGetAdminAccess();
  const createAccess = useCreateAdminAccess();
  const revokeAccess = useRevokeAdminAccess();
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<AdminAccess | null>(null);
  const mutating = createAccess.isPending || revokeAccess.isPending;

  async function submitCreate(values: AdminAccessFormValues): Promise<void> {
    try {
      const response = await createAccess.mutateAsync(values);
      setCreating(false);
      await message.success(response.message);
    } catch (error) {
      await message.error(normalizeHttpFailure(error).message);
    }
  }

  async function confirmRevoke(): Promise<void> {
    if (!revoking) return;
    try {
      const response = await revokeAccess.mutateAsync(revoking.id);
      setRevoking(null);
      await message.success(response.message);
    } catch (error) {
      await message.error(normalizeHttpFailure(error).message);
    }
  }

  if (accesses.isPending) {
    return <UiLoading message="در حال دریافت دسترسی‌ها…" className="min-h-64" />;
  }

  return (
    <section aria-labelledby="access-management-title" className="pt-2">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="access-management-title" className="mb-2 text-xl font-bold text-foreground">
            مدیریت دسترسی‌ها
          </h2>
          <p className="m-0 text-sm leading-7 text-muted">
            دسترسی ادمین‌های پنل را ایجاد یا لغو کنید.
          </p>
        </div>
        <UiButton className="w-full sm:w-auto" onClick={() => setCreating(true)}>
          ایجاد دسترسی
        </UiButton>
      </div>

      {accesses.isError ? (
        <div className="rounded-xl bg-surface-subtle p-4" role="alert">
          <p className="m-0 text-foreground">دریافت فهرست دسترسی‌ها ناموفق بود.</p>
          <UiButton
            className="mt-3"
            variant="secondary"
            disabled={accesses.isFetching}
            onClick={() => void accesses.refetch()}
          >
            تلاش دوباره
          </UiButton>
        </div>
      ) : accesses.data.result.length === 0 ? (
        <p className="rounded-xl bg-surface-subtle p-4 text-muted">
          هنوز دسترسی فعالی ثبت نشده است.
        </p>
      ) : (
        <AdminAccessList
          accesses={accesses.data.result}
          pending={mutating}
          onRevoke={setRevoking}
        />
      )}

      <CreateAdminAccessModal
        open={creating}
        pending={createAccess.isPending}
        onCancel={() => setCreating(false)}
        onSubmit={submitCreate}
      />
      <RevokeAdminAccessModal
        access={revoking}
        pending={revokeAccess.isPending}
        onCancel={() => {
          if (!revokeAccess.isPending) setRevoking(null);
        }}
        onConfirm={() => void confirmRevoke()}
      />
    </section>
  );
}

export default function AccessManagementRouteContent({
  serverAuthorized,
}: Readonly<{ serverAuthorized: boolean }>) {
  const { state } = useAuth();
  if (
    !serverAuthorized ||
    state.phase !== 'authenticated' ||
    !state.current.authorization.permissions.includes(ADMIN_ACCESS_MANAGE_PERMISSION)
  ) {
    return <ForbiddenAccessManagement />;
  }
  return <AuthorizedAccessManagement />;
}
