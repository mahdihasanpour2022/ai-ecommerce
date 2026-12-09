'use client';

import { UiHeading } from '@/components/shared/ui';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';

export const AccountInformation = () => {
  const customer = useCustomerAuthStore((state) => state.customer);
  const mobileDisplay = useCustomerAuthStore((state) => state.mobileDisplay);
  return (
    <section className="min-w-0 pb-6">
      <div className="flex flex-col gap-3 pb-16 sm:flex-row sm:items-center sm:justify-between">
        <UiHeading
          id="customer-account-information-title"
          type="h2"
          variant="style_1"
          className="text-foreground border-nice-red border-b-2 pb-2 pl-2 text-lg! font-bold sm:text-2xl"
        >
          اطلاعات حساب شما
        </UiHeading>
      </div>
      <div className="border-border bg-surface w-full overflow-hidden rounded-xl border shadow-sm">
        <table
          aria-labelledby="customer-account-information-title"
          className="text-foreground w-full border-collapse text-sm"
        >
          <thead className="bg-foreground/5 hidden sm:table-header-group">
            <tr>
              <th scope="col" className="border-border border-e px-4 py-4 text-start font-semibold">
                نام
              </th>
              <th scope="col" className="border-border border-e px-4 py-4 text-start font-semibold">
                نام خانوادگی
              </th>
              <th scope="col" className="px-4 py-4 text-start font-semibold">
                موبایل
              </th>
            </tr>
          </thead>
          <tbody className="block sm:table-row-group">
            <tr className="block sm:table-row">
              <td className="border-border grid grid-cols-2 items-center gap-3 border-b px-4 sm:table-cell sm:border-e sm:border-b-0 sm:py-4">
                <span className="text-foreground/60 border-border border-e py-4 font-semibold sm:hidden">
                  نام
                </span>
                <span className="min-w-0 wrap-break-word">{customer?.firstName || '—'}</span>
              </td>
              <td className="border-border grid grid-cols-2 items-center gap-3 border-b px-4 sm:table-cell sm:border-e sm:border-b-0 sm:py-4">
                <span className="border-border text-foreground/60 border-e py-4 font-semibold sm:hidden">
                  نام خانوادگی
                </span>
                <span className="min-w-0 wrap-break-word">{customer?.lastName || '—'}</span>
              </td>
              <td className="grid grid-cols-2 items-center gap-3 px-4 sm:table-cell sm:py-4">
                <span className="border-border text-foreground/60 border-e py-4 font-semibold sm:hidden">
                  موبایل
                </span>
                <span dir="ltr" className="min-w-0 text-end break-all sm:text-start">
                  {mobileDisplay || '—'}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
