'use client';

import {
  StorefrontHttpError,
  httpClient,
  onCustomerAuthenticationRefresh,
  onTerminalCustomerAuthenticationLoss,
} from '@/app/http/http-client';
import { ApiRoutes } from '@/constants/apiRoues';
import { checkoutStore } from '@/features/(checkout)/checkout/store/checkout-store';
import { ratingKeys } from '@/features/products/product/components/subsets/productRateComments/rating';
import { productKeys } from '@/features/products/product/queries/product-query';
import { cartKeys } from '@/features/shared/queries/cart-query';
import { favoriteKeys } from '@/features/shared/queries/favorite-query';
import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useCallback, useEffect } from 'react';
import { create } from 'zustand';
import type { CustomerAuthResponse, CustomerSnapshot } from './customer-auth';
import { customerQueryKeys } from './customer-auth';
import { formatIranianMobileForDisplay } from './mobile-entry';

type CustomerAuthStatus = 'anonymous' | 'authenticated' | 'loading' | 'unavailable';

interface CustomerAuthState {
  readonly customer: CustomerSnapshot | null;
  readonly mobileDisplay: string | null;
  readonly status: CustomerAuthStatus;
}

interface CustomerAuthStore extends CustomerAuthState {
  readonly setAuthenticated: (customer: CustomerSnapshot) => void;
  readonly setAnonymous: () => void;
  readonly setUnavailable: () => void;
}

interface BootstrapResult {
  readonly customer: CustomerSnapshot;
  readonly csrfToken?: string;
}

let bootstrapPromise: Promise<CustomerSnapshot> | null = null;

// snapshot غیرحساس نشست را فقط در حافظه نگه می‌دارد و اشتراک انتخابی state را فراهم می‌کند.
const customerAuthStore = create<CustomerAuthStore>()((set) => ({
  customer: null,
  mobileDisplay: null,
  status: 'loading',
  setAuthenticated: (customer) =>
    set({
      customer,
      mobileDisplay: formatIranianMobileForDisplay(customer.mobile),
      status: 'authenticated',
    }),
  setAnonymous: () => set({ customer: null, mobileDisplay: null, status: 'anonymous' }),
  setUnavailable: () => set({ status: 'unavailable' }),
}));

// مصرف‌کننده را فقط به بخش انتخاب‌شده از state احراز هویت مشترک می‌کند.
export function useCustomerAuthStore<T>(selector: (state: CustomerAuthState) => T): T {
  return customerAuthStore(selector);
}

// Bootstrap هم‌زمان را بین mountهای مرورگر مشترک نگه می‌دارد تا نشست دوبار نچرخد.
function bootstrapCustomer(): Promise<CustomerSnapshot> {
  bootstrapPromise ??= httpClient
    .post<CustomerAuthResponse<BootstrapResult>>(ApiRoutes.customerAuth.bootstrap)
    .then((response) => response.data.singleResult.customer)
    .finally(() => {
      bootstrapPromise = null;
    });
  return bootstrapPromise;
}

// تغییر هویت را با پاک‌سازی cacheهای وابسته هماهنگ می‌کند و هیچ credentialی را ذخیره نمی‌کند.
export function useCustomerAuthActions() {
  const queryClient = useQueryClient();
  const setAuthenticated = customerAuthStore((state) => state.setAuthenticated);
  const setAnonymous = customerAuthStore((state) => state.setAnonymous);

  // نشست تازه را می‌پذیرد و در تغییر هویت، Checkout و cacheهای وابسته را پاک می‌کند.
  const acceptCustomer = useCallback(
    (nextCustomer: CustomerSnapshot) => {
      const currentCustomerId = customerAuthStore.getState().customer?.id;
      if (currentCustomerId !== nextCustomer.id) {
        checkoutStore.getState().resetCheckout();
      }
      if (currentCustomerId !== undefined && currentCustomerId !== nextCustomer.id) {
        queryClient.removeQueries({ queryKey: customerQueryKeys.all });
        queryClient.removeQueries({ queryKey: favoriteKeys.all });
        queryClient.removeQueries({ queryKey: ratingKeys.all });
        queryClient.removeQueries({ queryKey: productKeys.all });
        queryClient.removeQueries({ queryKey: cartKeys.all });
      }
      setAuthenticated(nextCustomer);
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
    [queryClient, setAuthenticated],
  );

  // با پایان قطعی نشست، Checkout و cacheهای وابسته به مشتری را پاک می‌کند.
  const clearCustomer = useCallback(() => {
    checkoutStore.getState().resetCheckout();
    queryClient.removeQueries({ queryKey: customerQueryKeys.all });
    queryClient.removeQueries({ queryKey: customerQueryKeys.flow });
    queryClient.removeQueries({ queryKey: favoriteKeys.all });
    queryClient.removeQueries({ queryKey: ratingKeys.all });
    queryClient.removeQueries({ queryKey: productKeys.all });
    queryClient.removeQueries({ queryKey: cartKeys.all });
    setAnonymous();
  }, [queryClient, setAnonymous]);

  return { acceptCustomer, clearCustomer } as const;
}

// Bootstrap و رخدادهای transport را به state حافظه‌ای و cacheهای وابسته متصل نگه می‌دارد.
export function CustomerAuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const queryClient = useQueryClient();
  const setAnonymous = customerAuthStore((state) => state.setAnonymous);
  const setUnavailable = customerAuthStore((state) => state.setUnavailable);
  const { acceptCustomer, clearCustomer } = useCustomerAuthActions();

  useEffect(() => onTerminalCustomerAuthenticationLoss(clearCustomer), [clearCustomer]);

  // Access تازه، جزئیات شخصی‌سازی‌شده محصول را از سرور با هویت جاری همگام می‌کند.
  useEffect(
    () =>
      onCustomerAuthenticationRefresh(() => {
        void queryClient.invalidateQueries({ queryKey: productKeys.all });
      }),
    [queryClient],
  );

  useEffect(() => {
    let active = true;
    bootstrapCustomer().then(
      (nextCustomer) => {
        if (active) acceptCustomer(nextCustomer);
      },
      (error: unknown) => {
        if (!active) return;
        if (
          error instanceof StorefrontHttpError &&
          error.kind === 'http' &&
          [
            'AUTHENTICATION_REQUIRED',
            'CUSTOMER_ACCOUNT_DISABLED',
            'REFRESH_TOKEN_EXPIRED',
            'REFRESH_TOKEN_INVALID',
            'REFRESH_TOKEN_REUSED',
          ].includes(error.code)
        ) {
          checkoutStore.getState().resetCheckout();
          queryClient.removeQueries({ queryKey: customerQueryKeys.all });
          queryClient.removeQueries({ queryKey: favoriteKeys.all });
          queryClient.removeQueries({ queryKey: ratingKeys.all });
          queryClient.removeQueries({ queryKey: productKeys.all });
          queryClient.removeQueries({ queryKey: cartKeys.all });
          setAnonymous();
        } else {
          setUnavailable();
        }
      },
    );
    return () => {
      active = false;
    };
  }, [acceptCustomer, queryClient, setAnonymous, setUnavailable]);

  return children;
}
