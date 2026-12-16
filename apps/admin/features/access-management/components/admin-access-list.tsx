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
    <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-ink">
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
      <p className="m-0 text-xs leading-6 text-muted" role="note">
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
          <article key={access.id} className="rounded-xl border border-border bg-surface-subtle p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="m-0 font-bold text-foreground">{access.displayName ?? 'نام ثبت نشده'}</p>
              <RoleLabel role={access.role} />
            </div>
            <dl className="my-4 grid gap-2 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">شماره موبایل</dt>
                <dd className="m-0 text-foreground"><bdi dir="ltr">{access.mobile}</bdi></dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">آخرین بازدید</dt>
                <dd className="m-0 text-foreground">
                  {access.lastVisitedAt ? formatPersianDateTime(access.lastVisitedAt) : 'هنوز وارد نشده'}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">تاریخ ایجاد</dt>
                <dd className="m-0 text-foreground">{formatPersianDateTime(access.createdAt)}</dd>
              </div>
            </dl>
            <AccessAction access={access} pending={pending} onRevoke={onRevoke} />
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
        <table className="w-full min-w-xl border-collapse text-start text-sm">
          <caption className="sr-only">فهرست دسترسی‌های فعال ادمین</caption>
          <thead className="bg-surface-subtle text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-bold" scope="col">نام و نام خانوادگی</th>
              <th className="px-4 py-3 text-start font-bold" scope="col">شماره موبایل</th>
              <th className="px-4 py-3 text-start font-bold" scope="col">نقش</th>
              <th className="px-4 py-3 text-start font-bold" scope="col">آخرین بازدید</th>
              <th className="px-4 py-3 text-start font-bold" scope="col">تاریخ ایجاد</th>
              <th className="px-4 py-3 text-start font-bold" scope="col">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {accesses.map((access) => (
              <tr key={access.id} className="border-t border-border">
                <td className="px-4 py-4 font-medium">{access.displayName ?? 'نام ثبت نشده'}</td>
                <td className="px-4 py-4"><bdi dir="ltr">{access.mobile}</bdi></td>
                <td className="px-4 py-4"><RoleLabel role={access.role} /></td>
                <td className="whitespace-nowrap px-4 py-4">
                  {access.lastVisitedAt ? formatPersianDateTime(access.lastVisitedAt) : 'هنوز وارد نشده'}
                </td>
                <td className="whitespace-nowrap px-4 py-4">{formatPersianDateTime(access.createdAt)}</td>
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
