import { UiLoading } from '@/components/shared';
import { AccountInformation } from '@/features/(profile)/account-information/components/account-information';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'اطلاعات حساب کاربری',
  description: 'اطلاعات حساب کاربری شما',
};

const ProfilePage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <AccountInformation />
    </Suspense>
  );
};

export default ProfilePage;
