import { UiImage } from '@/components/shared/ui';
import { ProductByID, Variants } from '@/features/products/product/interfaces/productById';

interface Props {
  selectedVariant: Variants | undefined;
  currentProduct: ProductByID;
}

export const ProductImage = ({ currentProduct, selectedVariant }: Props) => {
  return (
    <div className="h-fit w-11/12!">
      <UiImage
        className="h-auto w-full rounded-xl object-contain"
        src={selectedVariant?.image?.url ?? currentProduct.image}
        alt={currentProduct.alt || currentProduct.name}
        width={350}
        height={350}
        fetchPriority="high"
        unoptimized={true}
      />
      <div className="scrollbar-gray flex w-full items-center justify-start gap-2 overflow-x-auto py-2">
        {currentProduct?.variants.map(({ id, image }) => (
          <div key={id} className="border-foreground/10 size-20 shrink-0 rounded-2xl border p-1">
            <UiImage
              className="max-h-auto w-full rounded-xl object-contain"
              src={image?.url as string}
              alt={`product-variant-image${image?.id}`}
              width={200}
              height={200}
              fetchPriority="high"
              unoptimized={true}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
