import { UiLoading } from '@/components/shared';
import { Review } from '@/features/(checkout)/review/components/review';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'بازنگری سبد خرید',
  description: 'بازنگری سبد خرید',
};

const ReviewPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <Review />;
    </Suspense>
  );
};

export default ReviewPage;
