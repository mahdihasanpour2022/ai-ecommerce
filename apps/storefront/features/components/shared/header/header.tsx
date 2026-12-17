'use client';

import { ThemeStoreToggle } from '@/components/shared';
import { Suspense } from 'react';
import LoginSignup from './subsets/loginSignup';
import SearchProduct from './subsets/searchProduct';
import ShoppingCart from './subsets/shoppingCart';
import StoreName from './subsets/storeName';

export const Header = () => {
  return (
    <header className="dark:bg-foreground route-padding sticky top-0 left-0 z-20 hidden w-full flex-col items-stretch gap-4 bg-white pt-16 pb-5 shadow-lg sm:flex! sm:flex-row! sm:items-center sm:justify-between">
      <div className="flex w-full flex-col items-start justify-start gap-6 sm:flex-row sm:items-center sm:gap-16">
        <StoreName />
        <Suspense fallback={<div className="min-h-11 w-full sm:max-w-md" aria-hidden="true" />}>
          <SearchProduct />
        </Suspense>
      </div>

      <div className="absolute top-4 left-4 w-fit sm:relative sm:top-0 sm:left-0">
        <div className="flex items-center justify-center! gap-0 sm:gap-1">
          <ThemeStoreToggle />
          <LoginSignup />
          <ShoppingCart />
        </div>
      </div>
    </header>
  );
};
