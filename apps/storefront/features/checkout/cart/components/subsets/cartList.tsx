import { UiHeading, UiSpan } from '@/components/shared/ui';
import { CartResult } from '@/features/shared/interfaces/cart';
import { numberFormatter } from '@/utils/numberFormatter';
import { CartItem } from './cartItem';

export const CartList = ({ cart }: { cart: CartResult }) => {
  return (
    <aside className="border-border bg-surface rounded-xl border p-4 sm:p-6 lg:col-span-2">
      <div className="border-border mb-5 flex items-center gap-3 border-b pb-5">
        <UiHeading
          variant="style_1"
          className="border-nice-red w-fit border-b-2 pb-2 pl-1 text-base"
        >
          سبد خرید
        </UiHeading>
        <UiSpan className="text-muted pb-2 text-sm" variant="style_2">
          {numberFormatter.format(cart.totalQuantity)} کالا
        </UiSpan>
      </div>
      <div className="divide-border divide-y">
        {cart.items.map((item) => (
          <CartItem key={item.cartItemId} item={item} />
        ))}
      </div>
    </aside>
  );
};
