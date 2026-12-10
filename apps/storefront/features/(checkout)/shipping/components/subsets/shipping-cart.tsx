import { UiImage, UiSpan } from '@/components/shared/ui';
import { CartItemResult } from '@/features/shared/interfaces/cart';
import { numberFormatter } from '@/utils/numberFormatter';
import clsx from 'clsx';

interface Props {
  item: CartItemResult;
  index: number;
  itemCount: number;
}

export const ShippingCart = ({ item, index, itemCount }: Props) => {
  return (
    <div className={clsx('h-40 w-40 pl-4!', index !== itemCount ? 'border-border border-l' : '')}>
      <div className="h-44 w-32 overflow-hidden pb-10">
        {item.mainImage ? (
          <UiImage
            className="h-44 w-32 rounded-xl object-contain"
            src={item.mainImage.url}
            alt={item.name}
            width={250}
            height={250}
            unoptimized
          />
        ) : (
          <UiSpan
            variant="style_1"
            className="text-muted bg-foreground/5 flex h-24 w-full items-center justify-center rounded-xl text-sm"
          >
            بدون تصویر
          </UiSpan>
        )}
        <div className="flex flex-col items-start justify-start gap-0 py-1">
          <UiSpan variant="style_7" className="inline-block max-w-full truncate">
            {item.name}
          </UiSpan>
          <UiSpan variant="style_7" className="inline-block max-w-full truncate">
            {numberFormatter.format(item.quantity)} عدد
          </UiSpan>
        </div>
      </div>
    </div>
  );
};
