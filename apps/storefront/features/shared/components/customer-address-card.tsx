import { Seperator } from '@/components/shared';
import { ChevronIcon } from '@/components/shared/icons/chevron-icon';
import { UiButton, UiHeading, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { showDeleteCustomerAddressModal } from '@/features/(profile)/address/components/delete-customer-address-modal-controller';
import { showEditCustomerAddressModal } from '@/features/(profile)/address/components/modals/customer-address-modal-controller';
import type { CustomerAddress } from '@/features/(profile)/address/interfaces/customer-address';
import edit from '@/public/assets/profile/red-edit-icon.webp';
import trash from '@/public/assets/profile/red-trash.webp';
import clsx from 'clsx';

interface Props {
  readonly address: CustomerAddress;
  readonly onChangeAddress?: () => void;
  readonly defaultSelectionPending?: boolean;
  readonly isSelected?: boolean;
  readonly onSelect?: (addressId: string) => void;
  readonly onSelectDefault?: (addressId: string) => void;
  readonly showActions?: boolean;
  readonly showFullAddress?: boolean;
  readonly canChangeAddress?: boolean;
}

// کارت، وضعیت پیش‌فرض یا انتخاب Checkout را نمایش می‌دهد و تغییر را فقط با callback صریح فعال می‌کند.
export const CustomerAddressCard = ({
  address,
  onChangeAddress,
  defaultSelectionPending = false,
  isSelected,
  onSelect,
  onSelectDefault,
  showActions = false,
  showFullAddress = false,
  canChangeAddress = false,
}: Props) => {
  const selected = isSelected ?? address.isDefault;
  const canSelectDefault = onSelectDefault !== undefined && !address.isDefault;
  const canSelectAddress = onSelect !== undefined && !selected;

  return (
    <article
      aria-busy={defaultSelectionPending || undefined}
      className={clsx(
        'bg-surface relative col-span-2 flex h-fit min-w-0 flex-col gap-4 rounded-2xl border p-4 shadow-sm sm:p-5',
        selected ? 'border-nice-red/80 border-2' : 'border-border',
      )}
    >
      {canSelectDefault || canSelectAddress ? (
        <button
          type="button"
          className="focus-visible:outline-nice-green absolute inset-0 z-0 cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait"
          aria-label={
            canSelectAddress
              ? `انتخاب ${address.title} به‌عنوان آدرس ارسال`
              : `انتخاب ${address.title} به‌عنوان آدرس پیش‌فرض`
          }
          disabled={defaultSelectionPending}
          onClick={() =>
            canSelectAddress ? onSelect?.(address.id) : onSelectDefault?.(address.id)
          }
        />
      ) : null}
      <div className="pointer-events-none relative z-10 flex min-w-0 items-center justify-between gap-3">
        <UiHeading
          className="text-foreground/70 flex min-w-0 flex-col items-start justify-start gap-1 text-base font-bold wrap-break-word sm:flex-row! sm:items-center! sm:justify-center! sm:text-base"
          variant="style_1"
        >
          {address.title}
          {address.isDefault ? (
            <UiSpan variant="style_12" className="px-0!">
              {`( پیش فرض )`}
            </UiSpan>
          ) : null}
        </UiHeading>
        {showActions ? (
          <div className="pointer-events-auto flex items-center justify-center gap-0">
            <UiButton
              type="button"
              variant="style_4"
              size="medium"
              className="hover:bg-nice-red/10 focus-visible:outline-nice-red w-fit! rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2"
              aria-label={`ویرایش آدرس ${address.title}`}
              onClick={() => showEditCustomerAddressModal(address)}
            >
              <UiImage src={edit} width={350} height={350} alt="" className="h-5! w-5!" />
            </UiButton>
            {!address.isDefault ? (
              <UiButton
                type="button"
                variant="style_2"
                size="icon"
                className="text-nice-red hover:bg-nice-red/10 focus-visible:outline-nice-red w-fit! shrink-0 rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                aria-label={`حذف آدرس ${address.title}`}
                onClick={() => showDeleteCustomerAddressModal(address)}
              >
                <UiImage src={trash} width={350} height={350} alt="" className="h-6! w-6!" />
              </UiButton>
            ) : null}
          </div>
        ) : null}
        {canChangeAddress && (
          <UiButton
            type="button"
            variant="style_6"
            size="small"
            className="pointer-events-auto flex items-center justify-start gap-0 sm:gap-2"
            aria-label="تغییر آدرس ارسال"
            disabled={!onChangeAddress}
            onClick={onChangeAddress}
          >
            تغییر آدرس
            <ChevronIcon className="h-4 w-4" />
          </UiButton>
        )}
      </div>
      <Seperator className="pointer-events-none relative z-10 my-0!" />
      {showFullAddress ? (
        <UiP variant="style_1" className="text-foreground/70!">
          {address.fullAddress}
        </UiP>
      ) : (
        <dl className="text-foreground/70 pointer-events-none relative z-10 grid w-full min-w-0 gap-1 text-sm leading-7">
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
      )}
    </article>
  );
};
