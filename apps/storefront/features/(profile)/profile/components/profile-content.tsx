import { ReactNode } from 'react';

export const ProfileContent = ({ children }: { children: ReactNode }) => {
  return (
    <div className="border-foreground/10 col-span-2 h-fit rounded-xl border md:col-span-3 p-4">
      {children}
    </div>
  );
};
