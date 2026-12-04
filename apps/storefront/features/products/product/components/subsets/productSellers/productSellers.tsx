import { Seperator } from '@/components/shared';
import { UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { ProductPrice } from '@/features/components/shared';
import { useProductCartControl } from '@/features/products/product/hooks/use-product-cart-control';
import fire from '@/public/assets/product/fire-quantity.webp';
import storeIcon from '@/public/assets/product/seller/store-icon.webp';
import trashIcon from '@/public/assets/product/trash.webp';
import { ProductByID, Variants } from '../../../interfaces/productById';
import { ProductBestPrice } from './subsets/productBestPrice';
import { ProductBetterPriceSuggest } from './subsets/productBetterPriceSuggest';
import { ProductGuarantee } from './subsets/productGuarantee';

interface ProductSellersProps {
  readonly currentProduct: ProductByID;
  readonly selectedVariant: Variants | undefined;
}

export const ProductSellers = ({ currentProduct, selectedVariant }: ProductSellersProps) => {
  const cartControl = useProductCartControl({ currentProduct, selectedVariant });

  return (
    <aside
      aria-label="اطلاعات فروشنده"
      className="border-foreground/10 bg-nice-gray sticky! top-4 flex h-fit flex-col items-start justify-start gap-2 rounded-2xl border p-4 lg:w-3/12"
    >
      <UiP className="text-foreground/90! font-bold!" variant="style_7">
        فروشنده :
      </UiP>
      <div className="flex items-end justify-start gap-2">
        <UiImage className="h-7! w-7! opacity-50" src={storeIcon} alt="" width={28} height={28} />
        <UiSpan className="" variant="style_6">
          فروشگاه ال ایکس
        </UiSpan>
      </div>
      <Seperator className="my-1!" />
      <ProductPrice
        className={{ wrapper: 'mt-0!' }}
        final_price={currentProduct.final_price}
        original_price={currentProduct.original_price}
        discount={currentProduct.discount}
        currency={currentProduct.currency}
      />
      <ProductBestPrice />
      <Seperator className="my-1!" />
      {selectedVariant && selectedVariant.quantity <= 3 && (
        <div className="flex items-center justify-start gap-1 pt-4">
          <UiImage className="h-4! w-4! border" src={fire} alt="fire-icon" width={28} height={28} />
          <UiSpan variant="style_9" className="text-nice-red">
            {`تنها ${selectedVariant.quantity} عدد در انبار باقی مانده`}
          </UiSpan>
        </div>
      )}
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

      <ProductGuarantee />
      <Seperator className="my-1!" />
      <ProductBetterPriceSuggest />
    </aside>
  );
};
