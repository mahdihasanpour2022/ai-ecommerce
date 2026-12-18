import { CartPaymentDetails } from '@/features/(checkout)/checkout/components/cartPaymentDetails';
import { CheckoutContent } from '@/features/(checkout)/checkout/components/checkout-content';
import { CheckoutRouteGuard } from '@/features/(checkout)/checkout/wrapper/checkout-route-guard';
import { ReactNode } from 'react';

const Checkoutlayout = ({ children }: { children: ReactNode }) => {
  return (
    <CheckoutRouteGuard>
      <section className="route-padding grid h-full w-full grid-cols-1 gap-5 sm:pt-16 pt-6 pb-5 lg:grid-cols-3">
        <CheckoutContent>{children}</CheckoutContent>
        <CartPaymentDetails />
      </section>
    </CheckoutRouteGuard>
  );
};

export default Checkoutlayout;
