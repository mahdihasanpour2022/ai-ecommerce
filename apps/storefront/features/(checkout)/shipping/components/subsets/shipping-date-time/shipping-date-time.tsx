'use client';

import { ShippingDate } from './subsets/shipping-date';
import { ShippingTime } from './subsets/shipping-time';

export const ShippingDateTime = () => {
  return (
    <div className='w-full overflow-hidden'>
      <ShippingDate />
      <ShippingTime />
    </div>
  );
};
