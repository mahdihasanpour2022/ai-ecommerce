import { ReactNode } from 'react';

export const CheckoutContent = ({ children }: { children: ReactNode }) => {
  return (
    <div className="col-span-2 h-fit lg:col-span-2 2xl:col-span-3">
      {children}
    </div>
  );
};