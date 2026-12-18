import { ReactNode } from 'react';

export const CheckoutContent = ({ children }: { children: ReactNode }) => {
  return (
    <div className="col-span-1 h-fit lg:col-span-2">
      {children}
    </div>
  );
};