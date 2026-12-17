const withQuery = (pathname: string, values: Readonly<Record<string, string>>) => {
  const query = new URLSearchParams(values).toString();
  return query ? `${pathname}?${query}` : pathname;
};

const normalizedProductName = (value: string) => {
  try {
    return decodeURIComponent(value).trim().normalize('NFC');
  } catch {
    return value.trim().normalize('NFC');
  }
};

const paths = {
  home: '/',
  auth: '/auth',
  verifyAuth: '/auth/verify',
  registerAuth: '/auth/register',
  checkout: '/checkout',
  checkoutCart: '/checkout/cart',
  checkoutShipping: '/checkout/shipping',
  checkoutReview: '/checkout/review',
  products: '/products',
  productByIdPattern: '/products/[productId]',
  productPattern: '/products/[productId]/[productName]',
  profile: '/profile',
  profileAddresses: '/profile/addresses',
  profileFavorites: '/profile/favorites',
  faq: '/faq',
  howToBy: '/how-to-by',
  returnPolicy: '/return-policy',
  categories: '/categories',
} as const;

type AuthRoute = (typeof paths)[keyof Pick<typeof paths, 'auth' | 'verifyAuth' | 'registerAuth'>];

export const AppRoutes = {
  ...paths,
  productById: (productId: string) => `${paths.products}/${encodeURIComponent(productId)}`,
  product: (productId: string, productName: string) =>
    `${paths.products}/${encodeURIComponent(productId)}/${encodeURIComponent(productName.trim())}`,
  isCanonicalProductName: (productNameSegment: string, productName: string) =>
    normalizedProductName(productNameSegment) === normalizedProductName(productName),
  productsByName: (name: string) => withQuery(paths.products, { name }),
  productsByCategory: (categoryId: string) => withQuery(paths.products, { categories: categoryId }),
  productsByTags: (tags: string) => withQuery(paths.products, { tags }),
  productsWithSearchParams: (searchParams: URLSearchParams) => {
    const query = searchParams.toString();
    return query ? `${paths.products}?${query}` : paths.products;
  },
  authWithReturnTo: (returnTo: string) => withQuery(paths.auth, { returnTo }),
  verifyAuthWithReturnTo: (returnTo: string) => withQuery(paths.verifyAuth, { returnTo }),
  registerAuthWithReturnTo: (returnTo: string) => withQuery(paths.registerAuth, { returnTo }),
  authFlowWithReturnTo: (pathname: AuthRoute, returnTo: string) =>
    withQuery(pathname, { returnTo }),
} as const;
