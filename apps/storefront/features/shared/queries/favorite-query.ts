const favoriteRootKey = ['favorite'] as const;

export const favoriteKeys = {
  all: favoriteRootKey,
  lists: () => [...favoriteRootKey, 'list'] as const,
  list: (page: number, pageSize: number) =>
    [...favoriteRootKey, 'list', { page, pageSize }] as const,
  infiniteList: (pageSize: number) =>
    [...favoriteRootKey, 'list', 'infinite', { pageSize }] as const,
  product: (productId: string) => [...favoriteRootKey, 'product', productId] as const,
};
