import { CartPaymentDetails } from '@/features/(checkout)/checkout/components/cartPaymentDetails';
import { CheckoutContent } from '@/features/(checkout)/checkout/components/checkout-content';
import { CheckoutRouteGuard } from '@/features/(checkout)/checkout/wrapper/checkout-route-guard';
import { ReactNode } from 'react';

const Checkoutlayout = ({ children }: { children: ReactNode }) => {
  return (
    <CheckoutRouteGuard>
      <section className="grid h-full w-full grid-cols-1 gap-5 px-6 pt-16 pb-5 sm:px-12 sm:pt-8 md:grid-cols-3 lg:px-24 2xl:grid-cols-4 2xl:px-36">
        <CheckoutContent>{children}</CheckoutContent>
        <CartPaymentDetails />
      </section>
    </CheckoutRouteGuard>
  );
};

export default Checkoutlayout;
