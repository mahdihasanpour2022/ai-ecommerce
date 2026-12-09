import { ProfileContent } from '@/features/(profile)/profile/components/profile-content';
import { ProfileSideBar } from '@/features/(profile)/profile/components/profile-side-bar';
import { ReactNode } from 'react';

const Profilelayout = ({ children }: { children: ReactNode }) => {
  return (
    <section className="grid h-full w-full grid-cols-1 gap-5 px-6 pt-16 pb-5 sm:px-12 sm:pt-8 md:grid-cols-4 lg:px-24 2xl:px-36">
      <ProfileSideBar />
      <ProfileContent>{children}</ProfileContent>
    </section>
  );
};

export default Profilelayout;
