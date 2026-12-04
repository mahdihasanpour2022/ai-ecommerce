import { UiHeading, UiImage, UiSpan } from '@/components/shared/ui';
import { ProductPrice } from '@/features/components/shared';
import { CartAvailabilityStatus, CartItemResult } from '@/features/shared/interfaces/cart';
import { numberFormatter } from '@/utils/numberFormatter';

export const CartItem = ({ item }: { readonly item: CartItemResult }) => {
  const isAvailable = item.availabilityStatus === 'AVAILABLE';

  const availabilityLabels: Readonly<Record<CartAvailabilityStatus, string>> = {
    AVAILABLE: 'موجود و آماده ارسال',
    OUT_OF_STOCK: 'ناموجود',
    INACTIVE: 'غیرفعال',
  };

  return (
    <article className="flex gap-2 py-3">
      <div className="flex items-start justify-between gap-4">
        <div className="bg-surface-subtle flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-xl sm:size-32">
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
      <div className="flex w-full flex-col flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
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
            <UiSpan variant="style_9" className="text-foreground/60">
              {numberFormatter.format(item.quantity)}
            </UiSpan>
          </div>
        </div>
        <div className="flex w-full items-end justify-between">
          <UiSpan
            variant="style_12"
            className={isAvailable ? 'text-nice-green text-sm' : 'text-danger! text-sm'}
          >
            {availabilityLabels[item.availabilityStatus]}
          </UiSpan>
          <ProductPrice
            final_price={item.payableUnitPrice}
            original_price={item.originalUnitPrice}
            discount={item.unitDiscount}
            currency={item.currency}
          />
        </div>
      </div>
    </article>
  );
};
