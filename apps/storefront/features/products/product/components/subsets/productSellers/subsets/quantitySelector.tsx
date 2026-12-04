import { UiButton, UiImage, UiSpan } from '@/components/shared/ui';
import { useProductCartControl } from '@/features/products/product/hooks/use-product-cart-control';
import { ProductByID, Variants } from '@/features/products/product/interfaces/productById';
import trashIcon from '@/public/assets/product/trash.webp';

interface Props {
  readonly currentProduct: ProductByID;
  readonly selectedVariant: Variants | undefined;
}

export const QuantitySelector = ({ currentProduct, selectedVariant }: Props) => {
  const cartControl = useProductCartControl({ currentProduct, selectedVariant });

  return (
    <>
      {cartControl.quantity > 0 ? (
        <div
          dir="ltr"
          role="group"
          aria-label="کنترل تعداد محصول در سبد خرید"
          aria-busy={cartControl.isPending || undefined}
          className="border-foreground/30 flex min-h-11 w-fit items-center justify-between gap-4 overflow-hidden rounded-xl border px-3"
        >
          <UiButton
            variant="style_11"
            size="none"
            className="text-nice-red h-fit! rounded-none text-xl font-bold disabled:cursor-not-allowed disabled:opacity-50"
            disabled={cartControl.isPending}
            aria-label={cartControl.quantity === 1 ? 'حذف محصول از سبد خرید' : 'کاهش تعداد محصول'}
            onClick={cartControl.decrementOrRemove}
          >
            {cartControl.quantity === 1 ? (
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
            {cartControl.quantity}
          </UiSpan>
          <UiButton
            variant="style_11"
            size="none"
            className="text-nice-red h-fit! rounded-none text-xl font-bold disabled:cursor-not-allowed disabled:opacity-50"
            disabled={cartControl.isPending || cartControl.isAtStockLimit}
            aria-label="افزایش تعداد محصول"
            onClick={cartControl.increment}
          >
            <UiSpan aria-hidden="true" variant="style_10" className="text-foreground/50! pt-0!">
              +
            </UiSpan>
          </UiButton>
        </div>
      ) : (
        <UiButton
          type="button"
          className="w-full!"
          variant="style_5"
          disabled={cartControl.actionDisabled}
          onClick={cartControl.add}
        >
          افزودن به سبد خرید
        </UiButton>
      )}
    </>
  );
};
