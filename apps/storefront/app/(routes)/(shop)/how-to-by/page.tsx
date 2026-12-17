import { UiLoading } from '@/components/shared';
import { HowToBuy } from '@/features/how-to-buy/components/how-to-by';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'شرایط خرید',
  description: 'اشنایی با نحوه خرید',
};

const HowToBuyPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <HowToBuy />
    </Suspense>
  );
};

export default HowToBuyPage;
