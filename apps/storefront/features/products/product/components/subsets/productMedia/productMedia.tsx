import { Dispatch, SetStateAction } from 'react';
import { ProductByID, Variants } from '../../../interfaces/productById';
import { ProductFavorite } from './subsets/productFavorite';
import { ProductImages } from './subsets/productImages/productImages';

interface Props {
  productId: string;
  selectedVariant: Variants | undefined;
  setSelectedVariant: Dispatch<SetStateAction<Variants | undefined>>;
  currentProduct: ProductByID;
}

export const ProductMedia = ({
  productId,
  selectedVariant,
  setSelectedVariant,
  currentProduct,
}: Props) => {
  return (
    <div className="flex w-full items-start justify-start gap-2 md:w-1/2">
      <ProductFavorite currentProduct={currentProduct} productId={productId} />
      <ProductImages
        currentProduct={currentProduct}
        selectedVariant={selectedVariant}
        setSelectedVariant={setSelectedVariant}
      />
    </div>
  );
};
