'use client';

import { UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { ProductPrice } from '@/features/components/shared/productPrice';
import { getProductHref } from '@/features/products/product/product-route';
import { Product } from '@/interfaces/product';
import clsx from 'clsx';
import { useRouter } from 'nextjs-toploader/app';

interface Props {
  product: Product;
  className?: {
    wrapper?: string;
  };
}

export const CollectionProductCard = ({ product, className }: Props) => {
  const router = useRouter();
  const { name, description, image, alt } = product;

  const navigateToSingleProduct = () => {
    router.push(getProductHref(product.id, product.name), { scroll: true });
  };

  return (
    <UiButton
      variant="style_4"
      size="small"
      className={clsx('', className?.wrapper)}
      onClick={navigateToSingleProduct}
    >
      <UiImage
        alt={alt}
        src={image}
        width={400}
        height={400}
        className="aspect-square h-auto w-full border! bg-center object-cover"
      />

      <div className="flex w-full! flex-1 flex-col items-start overflow-hidden pb-4">
        <div className="w-full space-y-1 pt-2">
          <UiP
            variant="style_1"
            className="line-clamp-2 py-0! text-start text-xs wrap-break-word whitespace-normal sm:text-[14px]! sm:leading-4!"
            title={alt}
          >
            {name}
          </UiP>
          <UiSpan
            title={description}
            variant="style_6"
            className="line-clamp-2 truncate text-start whitespace-nowrap"
          >
            {description}
          </UiSpan>
        </div>
        <ProductPrice
          final_price={product.final_price}
          original_price={product.original_price}
          discount={product.discount}
          currency={product.currency}
        />
      </div>
    </UiButton>
  );
};
