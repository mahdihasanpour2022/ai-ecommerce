import { UiHeading, UiImage, UiSpan } from '@/components/shared/ui';
import { useCartItemQuantityControl } from '@/features/(checkout)/cart/hooks/use-cart-item-quantity-control';
import { ProductPrice } from '@/features/components/shared';
import { QuantitySelector } from '@/features/shared/components/quantitySelector';
import { CartAvailabilityStatus, CartItemResult } from '@/features/shared/interfaces/cart';
import { numberFormatter } from '@/utils/numberFormatter';
import clsx from 'clsx';

export const CartItem = ({ item }: { readonly item: CartItemResult }) => {
  const isAvailable = item.availabilityStatus === 'AVAILABLE';
  const quantityControl = useCartItemQuantityControl(item);

  const availabilityLabels: Readonly<Record<CartAvailabilityStatus, string>> = {
    AVAILABLE: 'موجود و آماده ارسال',
    OUT_OF_STOCK: 'ناموجود',
    INACTIVE: 'غیرفعال',
  };

  return (
    <article className="flex sm:flex-row gap-2 py-3">
      <div className="flex items-start justify-between gap-4">
        <div className="bg-surface-subtle flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl sm:size-32">
          {item.mainImage ? (
            <UiImage
              className="size-full object-contain"
              src={item.mainImage.url}
              alt={item.name}
              width={item.mainImage.width}
              height={item.mainImage.height}
              unoptimized
            />
          ) : (
            <span className="text-muted text-sm">بدون تصویر</span>
          )}
        </div>
      </div>
      <div className="flex w-full flex-col sm:flex-row items-stretch justify-between gap-1">
        <div className="flex-1 w-fit">
          <UiHeading type="h2" className="pb-1 text-base whitespace-normal sm:text-lg">
            {item.name}
          </UiHeading>
          {item.description ? (
            <UiSpan variant="style_6" className="text-foreground/30! font-bold!">
              {item.description}
            </UiSpan>
          ) : null}
          <div className="text-muted mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {item.color ? (
              <div className="flex gap-1">
                <UiSpan variant="style_9" className="text-foreground/60">
                  رنگ:
                </UiSpan>
                <UiSpan variant="style_9" className="text-foreground/60">
                  {item.color}
                </UiSpan>
              </div>
            ) : null}
            {item.size ? (
              <div className="flex gap-1">
                <UiSpan variant="style_9" className="text-foreground/60">
                  سایز:
                </UiSpan>
                <UiSpan variant="style_9" className="text-foreground/60">
                  {item.size}
                </UiSpan>
              </div>
            ) : null}
          </div>
          <div className="flex gap-1 py-2">
            <UiSpan variant="style_9" className="text-foreground/60">
              تعداد در سفارش شما:
            </UiSpan>
            <UiSpan variant="style_9" className="bg-foreground/50 rounded-sm px-2 text-white">
              {numberFormatter.format(item.quantity)}
            </UiSpan>
          </div>
        </div>
        <div className="flex w-full sm:w-fit mr-auto flex-col items-start justify-between pt-4 gap-4">
            <UiSpan
              variant="style_6"
              className={clsx(
                'w-full ',
                isAvailable ? 'text-foreground/40! text-sm' : 'text-danger! text-sm',
              )}
            >
              {availabilityLabels[item.availabilityStatus]}
            </UiSpan>
          <QuantitySelector {...quantityControl} containerClassName="mr-auto rounded-full!" />
          <div className="flex items-end justify-end gap-5 w-full">
            <ProductPrice
              final_price={item.payableUnitPrice}
              original_price={item.originalUnitPrice}
              discount={item.unitDiscount}
              currency={item.currency}
            />
          </div>
        </div>
      </div>
    </article>
  );
};
