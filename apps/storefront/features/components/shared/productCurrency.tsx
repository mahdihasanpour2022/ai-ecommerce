import { UiImage } from '@/components/shared/ui';
import { Currency } from '@/interfaces/currency';
import rial from '@/public/assets/currency/rial.svg';
import toman from '@/public/assets/currency/toman.svg';
import clsx from 'clsx';

interface Props {
  currency?: Currency;
  className?: string;
}

export const ProductCurrency = ({ currency = 'IRR', className }: Props) => {
  return (
    <UiImage
      src={currency === 'IRR' ? rial : toman}
      alt={currency}
      width={300}
      height={300}
      className={clsx('h-4! w-4! opacity-80 sm:h-5! sm:w-5!', className)}
    />
  );
};
