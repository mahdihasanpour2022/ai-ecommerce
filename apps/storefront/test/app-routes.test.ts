import assert from 'node:assert/strict';
import test from 'node:test';
import { AppRoutes } from '../constants/appRoues';

test('builds encoded Storefront product and collection destinations', () => {
  assert.equal(
    AppRoutes.product('product/id', '  product name  '),
    '/products/product%2Fid/product%20name',
  );
  assert.equal(
    AppRoutes.productsByCategory('category/id'),
    '/products?categories=category%2Fid',
  );
  assert.equal(AppRoutes.productsByName('summer sale'), '/products?name=summer+sale');
  assert.equal(AppRoutes.productsByTags('our_suggest'), '/products?tags=our_suggest');
});

test('builds encoded authentication return destinations', () => {
  assert.equal(
    AppRoutes.verifyAuthWithReturnTo('/products?page=2'),
    '/auth/verify?returnTo=%2Fproducts%3Fpage%3D2',
  );
});

test('accepts encoded and decoded canonical Product name segments', () => {
  const productName = 'کلاه ساسنی';

  assert.equal(AppRoutes.isCanonicalProductName(productName, productName), true);
  assert.equal(
    AppRoutes.isCanonicalProductName(encodeURIComponent(productName), productName),
    true,
  );
  assert.equal(AppRoutes.isCanonicalProductName('نام متفاوت', productName), false);
});
