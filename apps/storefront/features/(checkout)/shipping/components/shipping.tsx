'use client';

import { Seperator } from '@/components/shared';
import { DefaultAddress } from './subsets/default-address';
import { ShippingCarts } from './subsets/shipping-carts';
import { ShippingDateTime } from './subsets/shipping-date-time/shipping-date-time';

export const Shipping = () => {
  return (
    <section className="border-border rounded-xl border p-4 sm:p-6 lg:col-span-2 col-span-1">
      <DefaultAddress />
      <Seperator />
      <ShippingCarts />
      <ShippingDateTime />
    </section>
  );
};
