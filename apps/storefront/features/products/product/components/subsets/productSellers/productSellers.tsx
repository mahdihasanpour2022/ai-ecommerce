import { Seperator } from '@/components/shared';
import { UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { ProductPrice } from '@/features/components/shared';
import { useProductCartControl } from '@/features/products/product/hooks/use-product-cart-control';
import { QuantitySelector } from '@/features/shared/components/quantitySelector';

import fire from '@/public/assets/product/fire-quantity.webp';
import storeIcon from '@/public/assets/product/seller/store-icon.webp';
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
      className="border-foreground/10 bg-nice-gray sm:sticky! top-4 flex h-fit flex-col items-start justify-start gap-2 rounded-2xl border p-4 w-full lg:w-3/12"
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
      <QuantitySelector
        actionDisabled={cartControl.actionDisabled}
        isAtStockLimit={cartControl.isAtStockLimit}
        isPending={cartControl.isPending}
        quantity={cartControl.quantity}
        onAdd={cartControl.add}
        onDecrementOrRemove={cartControl.decrementOrRemove}
        onIncrement={cartControl.increment}
      />

      <ProductGuarantee />
      <Seperator className="my-1!" />
      <ProductBetterPriceSuggest />
    </aside>
  );
};
