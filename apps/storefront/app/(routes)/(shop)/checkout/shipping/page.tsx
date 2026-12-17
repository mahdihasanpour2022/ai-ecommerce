import { UiLoading } from '@/components/shared';
import { Shipping } from '@/features/(checkout)/shipping/components/shipping';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'ثبت آدرس و زمان تحویل',
  description: 'ثبت آدرس و انتخاب زمان و ساعت تحویل سفارش',
};

const ShippingPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <Shipping />;
    </Suspense>
  );
};

export default ShippingPage;
