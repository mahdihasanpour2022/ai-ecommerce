import { UiLoading } from '@/components/shared';
import { Faq } from '@/features/faq/components/faq';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'سوالات متداول',
  description: 'پاسخگویی به سوالات رایج',
};

const FaqPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <Faq />
    </Suspense>
  );
};

export default FaqPage;
