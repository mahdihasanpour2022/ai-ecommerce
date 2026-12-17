import { UiLoading } from '@/components/shared';
import HomeCmp from '@/features/home/components/home';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'صفحه اصلی',
  description: 'صفحه اصلی سایت',
};

export default function Home() {
  return (
    <Suspense fallback={<UiLoading />}>
      <HomeCmp />;
    </Suspense>
  );
}
