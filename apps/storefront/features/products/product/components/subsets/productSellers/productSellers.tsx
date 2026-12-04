import { normalizeHttpFailure } from '@/app/http/http-client';
import { Seperator } from '@/components/shared';
import { UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { useAddCartItem } from '@/features/cart/hooks/use-add-cart-item';
import { ProductPrice } from '@/features/components/shared';
import { useCustomerAuth } from '@/features/customer-auth/auth-provider';
import { showGuestShopCartModal } from '@/features/products/product/components/modals/shopCart/guest-shop-cart-modal-controller';
import storeIcon from '@/public/assets/product/seller/store-icon.webp';
import { useRef } from 'react';
import { toast } from 'sonner';
import { ProductByID, Variants } from '../../../interfaces/productById';
import { ProductBestPrice } from './subsets/productBestPrice';
import { ProductBetterPriceSuggest } from './subsets/productBetterPriceSuggest';
import { ProductGuarantee } from './subsets/productGuarantee';

interface ProductSellersProps {
  readonly currentProduct: ProductByID;
  readonly selectedVariant: Variants | undefined;
}

export const ProductSellers = ({ currentProduct, selectedVariant }: ProductSellersProps) => {
  const { status: authStatus } = useCustomerAuth();
  const addCartItem = useAddCartItem();
  const submissionPendingRef = useRef(false);
  const selectedVariantIsValid =
    Boolean(selectedVariant?.id.trim()) &&
    currentProduct.variants.some((variant) => variant.id === selectedVariant?.id);
  const actionDisabled =
    authStatus === 'loading' ||
    authStatus === 'unavailable' ||
    !selectedVariantIsValid ||
    selectedVariant?.isAvailable !== true ||
    addCartItem.isPending;

  // مهمان را به ورود هدایت می‌کند و واریانت معتبر را فقط یک‌بار به سبد مشتری می‌افزاید.
  const addToCart = async () => {
    if (actionDisabled || submissionPendingRef.current || !selectedVariant) return;

    if (authStatus === 'anonymous') {
      showGuestShopCartModal();
      return;
    }
    if (authStatus !== 'authenticated') return;

    submissionPendingRef.current = true;
    try {
      const response = await addCartItem.mutateAsync({
        variantId: selectedVariant.id,
        quantity: 1,
      });
      toast.success(response.message);
    } catch (error) {
      toast.error(normalizeHttpFailure(error).message);
    } finally {
      submissionPendingRef.current = false;
    }
  };

  return (
    <aside
      aria-label="اطلاعات فروشنده"
      className="border-foreground/10 bg-nice-gray sticky! top-4 flex h-[96dvh]! flex-col items-start justify-start gap-2 rounded-2xl border p-4 lg:w-3/12"
    >
      <UiP className="text-foreground/90! font-bold!" variant="style_7">
        فروشنده :
      </UiP>
      <div className="flex items-end justify-start gap-2">
        <UiImage className="h-7! w-7! opacity-50" src={storeIcon} alt="" width={28} height={28} />
        <UiSpan className="" variant="style_6">
          نام فروشگاه
        </UiSpan>
      </div>
      <Seperator className="my-1!" />
      <ProductPrice product={currentProduct} className={{ wrapper: 'mt-0!' }} />
      <ProductBestPrice />
      <Seperator className="my-1!" />
      {currentProduct.quantity <= 3 && (
        <UiSpan variant="style_9" className="text-nice-red pt-4">
          {`تنها ${currentProduct.quantity} عدد در انبار باقی مانده`}
        </UiSpan>
      )}
      <UiButton
        type="button"
        className="w-full!"
        variant="style_5"
        disabled={actionDisabled}
        loading={addCartItem.isPending}
        onClick={addToCart}
      >
        {addCartItem.isPending ? 'در حال افزودن…' : 'افزودن به سبد خرید'}
      </UiButton>

      <ProductGuarantee />
      <Seperator className="my-1!" />
      <ProductBetterPriceSuggest />
    </aside>
  );
};
