import { Footer, Header, NavBarDesktop, NavBarMobile } from '@/features/components/shared';

const ShopLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <Header />
      <NavBarMobile />
      <NavBarDesktop />
      {children}
      <Footer />
    </>
  );
};

export default ShopLayout;
