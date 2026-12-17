import { ProfileContent } from '@/features/(profile)/profile/components/profile-content';
import { ProfileSideBar } from '@/features/(profile)/profile/components/profile-side-bar';
import { ReactNode } from 'react';

const Profilelayout = ({ children }: { children: ReactNode }) => {
  return (
    <section className="pb-5md:grid-cols-4 route-padding grid h-full w-full grid-cols-1 gap-5 pt-16">
      <ProfileSideBar />
      <ProfileContent>{children}</ProfileContent>
    </section>
  );
};

export default Profilelayout;
