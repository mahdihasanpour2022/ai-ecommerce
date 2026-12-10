import { QueryClient } from '@tanstack/react-query';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';

import {
  customerAuthDestination,
  safeReturnDestination,
} from '../features/customer-auth/customer-auth';
import type { CartResponse } from '../features/shared/interfaces/cart';
import { cartKeys, reconcileCartCaches } from '../features/shared/queries/cart-query';

// فایل مصرف‌کننده را مستقل از پوشه اجرای فرمان، از ریشه Storefront می‌خواند.
function readStorefrontSource(relativePath: string): string {
  return readFileSync(resolve(__dirname, '..', '..', relativePath), 'utf8');
}

const cartResponse = {
  statusCode: 200,
  hasError: false,
  message: 'سبد خرید به‌روزرسانی شد.',
  code: 'CART_UPDATED',
  count: 1,
  result: null,
  singleResult: {
    items: [],
    distinctItemsCount: 0,
    totalQuantity: 3,
    originalItemsTotal: 0,
    payableItemsTotal: 0,
    totalDiscount: 0,
    currency: 'IRR',
    isCheckoutEligible: true,
    updatedAt: '2026-12-04T10:00:00.000Z',
  },
  details: null,
} as const satisfies CartResponse;

// مسیر مهمان باید فقط Modal ورود را باز کند و مقصد بازگشت را در مرز داخلی امن نگه دارد.
void test('guest Product add opens only the Cart login modal with a safe return destination', () => {
  const controlSource = readStorefrontSource(
    'features/products/product/hooks/use-product-cart-control.ts',
  );
  const modalSource = readStorefrontSource(
    'features/products/product/components/modals/shopCart/guest-shop-cart-modal.tsx',
  );
  const anonymousBranch = controlSource.match(
    /if \(authStatus === 'anonymous'\) \{([\s\S]*?)\n\s*\}/u,
  )?.[1];

  assert.ok(anonymousBranch);
  assert.match(anonymousBranch, /showGuestShopCartModal\(\)/u);
  assert.doesNotMatch(anonymousBranch, /mutate/u);
  assert.match(
    modalSource,
    /safeReturnDestination\([\s\S]*window\.location\.pathname[\s\S]*window\.location\.search[\s\S]*window\.location\.hash/u,
  );
  assert.match(modalSource, /router\.replace\(customerAuthDestination\(returnTo\)\)/u);
  assert.equal(
    customerAuthDestination(safeReturnDestination('/products/item?color=red#details')),
    '/auth?returnTo=%2Fproducts%2Fitem%3Fcolor%3Dred%23details',
  );
  assert.equal(customerAuthDestination(safeReturnDestination('//attacker.example')), '/auth');
});

// افزودن احراز هویت‌شده باید Variant انتخابی را یک‌بار ارسال و نتیجه استاندارد را نمایش دهد.
void test('authenticated Product add uses the selected Variant and guards pending submissions', () => {
  const sellerSource = readStorefrontSource(
    'features/products/product/components/subsets/productSellers/productSellers.tsx',
  );
  const controlSource = readStorefrontSource(
    'features/products/product/hooks/use-product-cart-control.ts',
  );
  const selectorSource = readStorefrontSource('features/shared/components/quantitySelector.tsx');

  assert.match(
    controlSource,
    /currentProduct\.variants\.some\([\s\S]*variant\.id === selectedVariant\?\.id/u,
  );
  assert.match(controlSource, /selectedVariant\?\.isAvailable !== true/u);
  assert.match(controlSource, /submissionPendingRef\.current/u);
  assert.match(
    controlSource,
    /addCartItem\.mutateAsync\(\{ variantId: selectedVariant\.id, quantity: 1 \}\)/u,
  );
  assert.match(
    controlSource,
    /setOptimisticState\(\{ quantity: nextQuantity, variantId: selectedVariant\.id \}\)/u,
  );
  assert.match(controlSource, /catch \(error\)[\s\S]*setOptimisticState\(null\)/u);
  assert.match(controlSource, /availableQuantity = selectedVariant\?\.quantity \?\? 0/u);
  assert.match(controlSource, /quantity >= availableQuantity/u);
  assert.match(controlSource, /runOptimisticMutation\(1,[\s\S]*addCartItem\.mutateAsync/u);
  assert.match(
    controlSource,
    /runOptimisticMutation\(quantity \+ 1,[\s\S]*updateCartItem\.mutateAsync/u,
  );
  assert.match(
    controlSource,
    /runOptimisticMutation\(quantity - 1,[\s\S]*updateCartItem\.mutateAsync/u,
  );
  assert.match(controlSource, /quantity === 1[\s\S]*removeCartItem\.mutateAsync\(\)/u);
  assert.match(selectorSource, /quantity === 1[\s\S]*trashIcon/u);
  assert.match(
    selectorSource,
    /disabled=\{isPending \|\| isAtStockLimit\}/u,
  );
  assert.match(sellerSource, /isAtStockLimit=\{cartControl\.isAtStockLimit\}/u);
});

// پاسخ هر mutation باید هر دو نمای cache را بدون آغاز fetch تازه همگام کند.
void test('Cart mutations reconcile the full and indicator caches without an indicator request', () => {
  const queryClient = new QueryClient();
  let indicatorRequests = 0;
  queryClient.setQueryDefaults(cartKeys.indicator, {
    queryFn: async () => {
      indicatorRequests += 1;
      return cartResponse;
    },
  });

  reconcileCartCaches(queryClient, cartResponse);

  assert.deepEqual(queryClient.getQueryData(cartKeys.full), cartResponse);
  assert.deepEqual(queryClient.getQueryData(cartKeys.indicator), {
    ...cartResponse,
    singleResult: { totalQuantity: 3 },
  });
  assert.equal(queryClient.getQueryState(cartKeys.indicator)?.fetchStatus, 'idle');
  assert.equal(indicatorRequests, 0);

  for (const hookPath of [
    'features/products/product/components/subsets/cart/hooks/use-add-cart-item.ts',
    'features/products/product/components/subsets/cart/hooks/use-update-cart-item.ts',
    'features/products/product/components/subsets/cart/hooks/use-remove-cart-item.ts',
    'features/products/product/components/subsets/cart/hooks/use-clear-cart.ts',
  ]) {
    assert.match(
      readStorefrontSource(hookPath),
      /onSuccess\(response\)[\s\S]*reconcileCartCaches\(queryClient, response\)/u,
    );
  }
});

// Header باید شمارنده را فقط برای مشتری معتبر بگیرد و مهمان را از مسیر Modal به ورود هدایت کند.
void test('Header Cart handles authentication states and quantity accessibly', () => {
  const source = readStorefrontSource('features/components/shared/header/subsets/shoppingCart.tsx');

  assert.match(source, /useGetCartIndicator\(authStatus === 'authenticated'\)/u);
  assert.match(source, /singleResult\.totalQuantity \?\? 0/u);
  assert.match(
    source,
    /authStatus === 'anonymous'[\s\S]*showGuestShopCartModal\(AppRoutes\.checkoutCart\)/u,
  );
  assert.match(source, /authStatus === 'unavailable'[\s\S]*toast\.error/u);
  assert.match(source, /indicator\.isError[\s\S]*indicator\.error\.message/u);
  assert.match(source, /disabled=\{cartPending\}/u);
  assert.match(source, /push\(AppRoutes\.checkoutCart\)/u);
  assert.match(source, /aria-label=\{accessibleLabel\}/u);
  assert.match(source, /\{totalQuantity > 0 \?/u);
  assert.match(source, /aria-hidden="true"/u);
  assert.match(source, /absolute -top-1 -left-2/u);
});

// صفحهٔ سبد باید همان cache کامل mutationها را مصرف کند و تمام حالت‌های پاسخ را نمایش دهد.
void test('Cart page consumes the full cache and renders response items and totals', () => {
  const hookSource = readStorefrontSource('features/checkout/cart/hooks/use-get-cart.ts');
  const cartSource = readStorefrontSource('features/checkout/cart/components/cart.tsx');
  const listSource = readStorefrontSource(
    'features/checkout/cart/components/subsets/cartList.tsx',
  );
  const paymentSource = readStorefrontSource(
    'features/checkout/cart/components/subsets/paymentDetails.tsx',
  );

  assert.match(hookSource, /queryKey: cartKeys\.full/u);
  assert.match(hookSource, /customerAuth: \{ refreshEligible: true \}/u);
  assert.match(listSource, /cart\.items\.map/u);
  assert.match(listSource, /item\.cartItemId/u);
  assert.match(paymentSource, /cart\.originalItemsTotal/u);
  assert.match(paymentSource, /cart\.payableItemsTotal/u);
  assert.match(paymentSource, /cart\.totalDiscount/u);
  assert.match(cartSource, /isLoading/u);
  assert.match(cartSource, /isError/u);
  assert.match(cartSource, /cart\.items\.length === 0/u);
});

void test('Cart item quantity control updates, removes, and honors the Backend ceiling', () => {
  const itemSource = readStorefrontSource(
    'features/checkout/cart/components/subsets/cartItem.tsx',
  );
  const controlSource = readStorefrontSource(
    'features/checkout/cart/hooks/use-cart-item-quantity-control.ts',
  );
  const selectorSource = readStorefrontSource('features/shared/components/quantitySelector.tsx');
  const productSellerSource = readStorefrontSource(
    'features/products/product/components/subsets/productSellers/productSellers.tsx',
  );

  assert.match(itemSource, /useCartItemQuantityControl\(item\)/u);
  assert.match(itemSource, /<QuantitySelector \{\.\.\.quantityControl\}[\s\S]*\/>/u);
  assert.doesNotMatch(itemSource, /currentProduct/u);
  assert.match(controlSource, /quantity >= item\.maxQuantity/u);
  assert.match(controlSource, /updateCartItem\.mutateAsync/u);
  assert.match(controlSource, /removeCartItem\.mutateAsync/u);
  assert.match(selectorSource, /disabled=\{isPending \|\| isAtStockLimit\}/u);
  assert.match(productSellerSource, /useProductCartControl/u);
  assert.match(productSellerSource, /<QuantitySelector/u);
});

// ادامه Checkout باید فقط با کلیک کاربر نسخه فعلی سبد را ثبت کند و هر mutation آن را پاک کند.
void test('Cart confirmation is explicit and successful mutations invalidate Checkout state', () => {
  const paymentSource = readStorefrontSource(
    'features/(checkout)/checkout/components/cartPaymentDetails.tsx',
  );

  assert.match(paymentSource, /useCheckoutStore\(\(state\) => state\.markCartReviewed\)/u);
  assert.match(
    paymentSource,
    /if \(pathname === AppRoutes\.checkoutCart\) \{\s*markCartReviewed\(cart\.updatedAt\);\s*push\(AppRoutes\.checkoutShipping\)/u,
  );
  assert.match(paymentSource, /disabled=\{!cart\.isCheckoutEligible\}/u);

  for (const hookPath of [
    'features/products/product/components/subsets/cart/hooks/use-add-cart-item.ts',
    'features/products/product/components/subsets/cart/hooks/use-update-cart-item.ts',
    'features/products/product/components/subsets/cart/hooks/use-remove-cart-item.ts',
    'features/products/product/components/subsets/cart/hooks/use-clear-cart.ts',
  ]) {
    assert.match(
      readStorefrontSource(hookPath),
      /onSuccess\(response\)[\s\S]*checkoutStore\.getState\(\)\.invalidateAfterCartChange\(\)/u,
    );
  }
});

// خروج، فقدان نشست و تغییر هویت باید شاخه کامل Cart را حذف کنند تا badge نیز صفر شود.
void test('logout or identity loss clears Cart data and removes the badge source', () => {
  const authProviderSource = readStorefrontSource('features/customer-auth/auth-provider.tsx');
  const headerSource = readStorefrontSource(
    'features/components/shared/header/subsets/shoppingCart.tsx',
  );
  const cartClearCount = [
    ...authProviderSource.matchAll(/removeQueries\(\{ queryKey: cartKeys\.all \}\)/gu),
  ].length;

  assert.equal(cartClearCount, 3);
  assert.match(headerSource, /singleResult\.totalQuantity \?\? 0/u);
  assert.match(headerSource, /\{totalQuantity > 0 \?/u);
});

void test('Checkout route guard includes the definitive empty Cart protection', () => {
  const guardSource = readStorefrontSource(
    'features/(checkout)/checkout/wrapper/checkout-route-guard.tsx',
  );

  assert.match(guardSource, /authStatus === 'authenticated'/u);
  assert.match(guardSource, /indicator\.isSuccess/u);
  assert.match(guardSource, /!indicator\.isFetching/u);
  assert.match(guardSource, /redirectStarted\.current/u);
  assert.match(guardSource, /redirectTo = AppRoutes\.home/u);
  assert.match(guardSource, /toast\.warning/u);
  assert.match(guardSource, /replace\(redirectTo\)/u);
  assert.match(guardSource, /role="status"/u);
});
