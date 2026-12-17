import { UiLoading } from '@/components/shared';
import { ProfileAddresses } from '@/features/(profile)/address/components/profile-addresses';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'آدرس ها',
  description: 'آدرس های شما',
};

const ProfileAddressesPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <ProfileAddresses />;
    </Suspense>
  );
};

export default ProfileAddressesPage;
