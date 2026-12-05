'use client';

import { ProfileContent } from './subsets/profile-content';
import { ProfileSideBar } from './subsets/profile-side-bar';

export const Profile = () => {
  return (
    <div className="grid h-fit w-full grid-cols-3 gap-5 px-6 pt-16 pb-5 sm:px-12 sm:pt-8 md:grid-cols-4 lg:px-24 2xl:px-36">
      <ProfileSideBar />
      <ProfileContent />
    </div>
  );
};
