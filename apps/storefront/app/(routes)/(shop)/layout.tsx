import { Footer, Header, NavBar } from '@/features/components/shared';

const ShopLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <section>
      <Header />
      <NavBar />
      {children}
      <Footer />
    </section>
  );
};

export default ShopLayout;
