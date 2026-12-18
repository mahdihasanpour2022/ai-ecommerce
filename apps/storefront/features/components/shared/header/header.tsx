'use client';

// import { ThemeStoreToggle } from '@/components/shared';
import { Suspense } from 'react';
import LoginSignup from './subsets/loginSignup';
import SearchProduct from './subsets/searchProduct';
import ShoppingCart from './subsets/shoppingCart';
import StoreName from './subsets/storeName';

export const Header = () => {
  return (
    <header className="dark:bg-foreground route-padding bg-nice-red sticky top-0 left-0 z-20 flex! w-full flex-col items-stretch gap-4 pt-4 pb-3 shadow-md sm:flex-row! sm:items-center sm:justify-between sm:bg-white! sm:pt-16 sm:pb-5">
      <div className="flex w-full flex-col items-start justify-start gap-2 sm:flex-row sm:items-center sm:gap-16">
        <StoreName />
        <Suspense fallback={<div className="min-h-11 w-full sm:max-w-md" aria-hidden="true" />}>
          <SearchProduct />
        </Suspense>
      </div>

      <div className="hidden w-fit sm:relative! sm:block">
        <div className="flex items-center justify-center! gap-0 sm:gap-1">
          {/* <ThemeStoreToggle /> */}
          <LoginSignup />
          <ShoppingCart />
        </div>
      </div>
    </header>
  );
};
