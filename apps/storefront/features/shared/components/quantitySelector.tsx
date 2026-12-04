import { UiButton, UiImage, UiSpan } from '@/components/shared/ui';
import trashIcon from '@/public/assets/product/trash.webp';
import clsx from 'clsx';

interface QuantitySelectorProps {
  readonly quantity: number;
  readonly isPending: boolean;
  readonly isAtStockLimit: boolean;
  readonly actionDisabled?: boolean;
  readonly onAdd?: () => void;
  readonly onIncrement: () => void;
  readonly onDecrementOrRemove: () => void;
  readonly containerClassName?: string;
}

export const QuantitySelector = ({
  quantity,
  isPending,
  isAtStockLimit,
  actionDisabled = false,
  onAdd,
  onIncrement,
  onDecrementOrRemove,
  containerClassName,
}: QuantitySelectorProps) => {
  if (quantity < 1) {
    return onAdd ? (
      <UiButton
        type="button"
        className="w-full!"
        variant="style_5"
        disabled={actionDisabled}
        onClick={onAdd}
      >
        افزودن به سبد خرید
      </UiButton>
    ) : null;
  }

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="کنترل تعداد محصول در سبد خرید"
      aria-busy={isPending || undefined}
      className={clsx(
        'border-foreground/30 flex min-h-11 w-fit items-center justify-between gap-4 overflow-hidden rounded-xl border px-3',
        containerClassName,
      )}
    >
      <UiButton
        variant="style_11"
        size="none"
        className="text-nice-red h-fit! rounded-none text-xl font-bold disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isPending}
        aria-label={quantity === 1 ? 'حذف محصول از سبد خرید' : 'کاهش تعداد محصول'}
        onClick={onDecrementOrRemove}
      >
        {quantity === 1 ? (
          <UiImage
            src={trashIcon}
            alt=""
            width={20}
            height={20}
            variant="style_2"
            className="border-foreground size-4 object-contain"
          />
        ) : (
          <UiSpan aria-hidden="true" variant="style_10" className="text-foreground/50! pt-0!">
            −
          </UiSpan>
        )}
      </UiButton>
      <UiSpan aria-live="polite" variant="style_5" className="text-foreground/50! font-bold">
        {quantity}
      </UiSpan>
      <UiButton
        variant="style_11"
        size="none"
        className="text-nice-red h-fit! rounded-none text-xl font-bold disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isPending || isAtStockLimit}
        aria-label="افزایش تعداد محصول"
        onClick={onIncrement}
      >
        <UiSpan aria-hidden="true" variant="style_10" className="text-foreground/50! pt-0!">
          +
        </UiSpan>
      </UiButton>
    </div>
  );
};
