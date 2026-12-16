'use client';

import { UiButton } from '@/app/components/shared/ui-button';
import type { AdminAccess } from '@/features/access-management/interfaces/admin-access-contract';
import { formatPersianDateTime } from '@/utils/date-time';

interface AdminAccessListProps {
  readonly accesses: readonly AdminAccess[];
  readonly pending: boolean;
  readonly onRevoke: (access: AdminAccess) => void;
}

function RoleLabel({ role }: Readonly<{ role: AdminAccess['role'] }>) {
  return (
    <span className="bg-brand-soft text-brand-ink inline-flex rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap">
      {role === 'SUPER_ADMIN' ? 'مدیر ارشد' : 'ادمین'}
    </span>
  );
}

function AccessAction({
  access,
  pending,
  onRevoke,
}: Readonly<{
  access: AdminAccess;
  pending: boolean;
  onRevoke: (access: AdminAccess) => void;
}>) {
  if (access.role === 'SUPER_ADMIN') {
    return (
      <p className="text-muted m-0 text-xs leading-6" role="note">
        لغو دسترسی مدیر ارشد فقط از مسیر عملیاتی امن انجام می‌شود.
      </p>
    );
  }
  return (
    <UiButton
      size="small"
      variant="dangerSubtle"
      disabled={pending}
      onClick={() => onRevoke(access)}
      aria-label={`لغو دسترسی ${access.mobile}`}
    >
      لغو دسترسی
    </UiButton>
  );
}

export function AdminAccessList({ accesses, pending, onRevoke }: AdminAccessListProps) {
  return (
    <>
      <div className="grid gap-3 md:hidden" aria-label="فهرست دسترسی‌های ادمین">
        {accesses.map((access) => (
          <article
            key={access.id}
            className="border-border bg-surface-subtle rounded-xl border p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-foreground m-0 font-bold">
                {access.displayName ?? 'نام ثبت نشده'}
              </p>
              <RoleLabel role={access.role} />
            </div>
            <dl className="my-4 grid gap-2 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">شماره موبایل</dt>
                <dd className="text-foreground m-0">
                  <bdi dir="ltr">{access.mobile}</bdi>
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">آخرین بازدید</dt>
                <dd className="text-foreground m-0">
                  {access.lastVisitedAt
                    ? formatPersianDateTime(access.lastVisitedAt)
                    : 'هنوز وارد نشده'}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">تاریخ ایجاد</dt>
                <dd className="text-foreground m-0">{formatPersianDateTime(access.createdAt)}</dd>
              </div>
            </dl>
            <AccessAction access={access} pending={pending} onRevoke={onRevoke} />
          </article>
        ))}
      </div>

      <div className="border-border hidden overflow-x-auto rounded-xl border md:block">
        <table className="w-full min-w-xl border-collapse text-start text-sm">
          <caption className="sr-only">فهرست دسترسی‌های فعال ادمین</caption>
          <thead className="bg-surface-subtle text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-bold" scope="col">
                نام و نام خانوادگی
              </th>
              <th className="px-4 py-3 text-start font-bold" scope="col">
                شماره موبایل
              </th>
              <th className="px-4 py-3 text-start font-bold" scope="col">
                نقش
              </th>
              <th className="px-4 py-3 text-start font-bold" scope="col">
                آخرین بازدید
              </th>
              <th className="px-4 py-3 text-start font-bold" scope="col">
                تاریخ ایجاد
              </th>
              <th className="px-4 py-3 text-start font-bold" scope="col">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody>
            {accesses.map((access) => (
              <tr key={access.id} className="border-border border-t">
                <td className="px-4 py-4 font-medium">{access.displayName ?? 'نام ثبت نشده'}</td>
                <td className="px-4 py-4">
                  <bdi dir="ltr">{access.mobile}</bdi>
                </td>
                <td className="px-4 py-4">
                  <RoleLabel role={access.role} />
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {access.lastVisitedAt
                    ? formatPersianDateTime(access.lastVisitedAt)
                    : 'هنوز وارد نشده'}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {formatPersianDateTime(access.createdAt)}
                </td>
                <td className="max-w-xs px-4 py-4">
                  <AccessAction access={access} pending={pending} onRevoke={onRevoke} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
