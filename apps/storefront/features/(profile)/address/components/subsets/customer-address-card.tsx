import { Seperator } from '@/components/shared';
import { UiButton, UiHeading, UiImage } from '@/components/shared/ui';
import { showDeleteCustomerAddressModal } from '@/features/(profile)/address/components/delete-customer-address-modal-controller';
import { showEditCustomerAddressModal } from '@/features/(profile)/address/components/modals/customer-address-modal-controller';
import { CustomerAddress } from '@/features/(profile)/address/interfaces/customer-address';
import edit from '@/public/assets/profile/red-edit-icon.webp';
import trash from '@/public/assets/profile/red-trash.webp';

// اطلاعات ضروری آدرس را بدون شکستن چیدمان موبایل و با کنترل ویرایش قابل دسترس نمایش می‌دهد.
export const CustomerAddressCard = ({ address }: { readonly address: CustomerAddress }) => {
  return (
    <article className="border-border bg-surface col-span-2 flex h-fit min-w-0 flex-col gap-4 rounded-2xl border p-4 shadow-sm sm:p-5">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <UiHeading
          className="text-foreground/70 min-w-0 text-base font-bold wrap-break-word sm:text-base"
          variant="style_2"
        >
          {address.title}
        </UiHeading>
        <div className="flex items-center justify-center gap-0">
          <UiButton
            type="button"
            variant="style_4"
            size="medium"
            className="hover:bg-nice-red/10 focus-visible:outline-nice-red w-fit! rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-label={`ویرایش آدرس ${address.title}`}
            onClick={() => showEditCustomerAddressModal(address)}
          >
            <UiImage src={edit} width={350} height={350} alt="trash" className="h-5! w-5!" />
          </UiButton>
          <UiButton
            type="button"
            variant="style_2"
            size="icon"
            className="text-nice-red hover:bg-nice-red/10 focus-visible:outline-nice-red w-fit! shrink-0 rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-label={`حذف آدرس ${address.title}`}
            onClick={() => showDeleteCustomerAddressModal(address)}
          >
            <UiImage src={trash} width={350} height={350} alt="trash" className="h-6! w-6!" />
          </UiButton>
        </div>
      </div>
      <Seperator className="my-0!" />
      <dl className="text-foreground/70 grid w-full min-w-0 gap-1 text-sm leading-7">
        <div className="flex items-center justify-start gap-3">
          <div className="flex min-w-0 flex-wrap gap-x-2">
            <dt className="font-semibold">استان:</dt>
            <dd className="min-w-0 wrap-break-word">{address.provinceName}</dd>
          </div>
          <div className="flex min-w-0 flex-wrap gap-x-2">
            <dt className="font-semibold">شهر:</dt>
            <dd className="min-w-0 wrap-break-word">{address.cityName}</dd>
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-start justify-start gap-1">
          <div className="flex items-start justify-start gap-3">
            <dt className="font-semibold">نشانی:</dt>
            <dd className="wrap-break-word">{address.addressLine}</dd>
          </div>
          <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-1">
            <div className="flex gap-2">
              <dt className="font-semibold">پلاک:</dt>
              <dd>{address.plaque}</dd>
            </div>
            {address.unit ? (
              <div className="flex gap-2">
                <dt className="font-semibold">واحد:</dt>
                <dd>{address.unit}</dd>
              </div>
            ) : null}
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-semibold">کدپستی:</dt>
              <dd dir="ltr" className="min-w-0 break-all">
                {address.postalCode}
              </dd>
            </div>
          </div>
        </div>
      </dl>
    </article>
  );
};
