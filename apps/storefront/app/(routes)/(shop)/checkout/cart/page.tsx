import { UiLoading } from '@/components/shared';
import { Cart } from '@/features/(checkout)/cart/components/cart';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'مشاهده سبد خرید',
  description: 'مشاهده سبد خرید',
};

const CartPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <Cart />;
    </Suspense>
  );
};

export default CartPage;
