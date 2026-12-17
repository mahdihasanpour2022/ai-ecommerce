import { UiLoading } from '@/components/shared';
import { ReturnPolicy } from '@/features/return-policy/components/return-policy';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'شرایط بازگشت کالا',
  description: 'آگاهی از شرایط مرجوع کردن کالا',
};

const ReturnPolicyPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <ReturnPolicy />
    </Suspense>
  );
};

export default ReturnPolicyPage;
