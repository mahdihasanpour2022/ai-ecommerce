import { UiSpan } from '@/components/shared/ui';

import { Currency } from '@/interfaces/currency';
import clsx from 'clsx';
import { ProductCurrency } from './productCurrency';

interface Props {
  final_price: number;
  original_price: number;
  discount: number;
  currency: Currency;
  className?: {
    wrapper?: string;
  };
}

export const ProductPrice = ({
  final_price,
  original_price,
  discount,
  currency,
  className,
}: Props) => {
  return (
    <div
      className={clsx(
        'mt-auto flex h-fit w-full flex-col items-end justify-center',
        className?.wrapper,
      )}
    >
      <div className="flex items-center justify-end gap-2">
        {discount > 0 && (
          <UiSpan variant="style_4" className="">
            %{discount}
          </UiSpan>
        )}
        <UiSpan variant="style_3" className="">
          {original_price.toLocaleString()}
        </UiSpan>
      </div>
      <div className="flex h-full w-full items-center justify-end gap-1">
        <UiSpan variant="style_5" className="">
          {final_price.toLocaleString()}
        </UiSpan>
        <ProductCurrency className="opacity-90!" currency={currency} />
      </div>
    </div>
  );
};
