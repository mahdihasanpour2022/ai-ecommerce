import { ProductByID, Variants } from '../../../interfaces/productById';
import { ProductFavorite } from './subsets/productFavorite';
import { ProductImage } from './subsets/productImage';

interface Props {
  productId: string;
  selectedVariant: Variants | undefined;
  currentProduct: ProductByID;
}

export const ProductMedia = ({ productId, selectedVariant, currentProduct }: Props) => {
  return (
    <div className="flex w-full items-start justify-start gap-2 md:w-1/2">
      <ProductFavorite currentProduct={currentProduct} productId={productId} />
      <ProductImage currentProduct={currentProduct} selectedVariant={selectedVariant} />
    </div>
  );
};
