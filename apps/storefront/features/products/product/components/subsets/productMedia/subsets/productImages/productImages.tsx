import { UiButton, UiImage } from '@/components/shared/ui';
import { ProductByID, Variants } from '@/features/products/product/interfaces/productById';
import { Dispatch, SetStateAction } from 'react';
import { MainProductImage } from './subsets/mainProductImage';

interface Props {
  selectedVariant: Variants | undefined;
  setSelectedVariant: Dispatch<SetStateAction<Variants | undefined>>;
  currentProduct: ProductByID;
}

export const ProductImages = ({ currentProduct, selectedVariant, setSelectedVariant }: Props) => {
  const mainImageSrc = selectedVariant?.image?.url ?? currentProduct.image;

  return (
    <div className="h-fit w-11/12!">
      <MainProductImage
        src={mainImageSrc}
        alt={currentProduct.alt || currentProduct.name}
        variants={currentProduct.variants}
        selectedVariantId={selectedVariant?.id}
        onSelectVariant={setSelectedVariant}
      />
      <div className="scrollbar-gray flex w-full items-center justify-start gap-2 overflow-x-auto">
        {currentProduct?.variants.length > 0 &&
          currentProduct?.variants.map((variant) => (
            <UiButton
              key={variant.id}
              size="none"
              variant="style_11"
              className="border-foreground/10 size-20! shrink-0 rounded-2xl border p-1"
              onClick={() => setSelectedVariant(variant)}
            >
              <UiImage
                className="max-h-auto w-full rounded-xl object-contain"
                src={variant.image?.url as string}
                alt={`product-variant-image${variant.image?.id}`}
                width={200}
                height={200}
                fetchPriority="high"
                unoptimized={true}
              />
            </UiButton>
          ))}
      </div>
    </div>
  );
};
