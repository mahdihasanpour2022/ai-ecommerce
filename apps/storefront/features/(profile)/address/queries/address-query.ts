const addressRootKey = ['customer-addresses'] as const;

export const addressKeys = {
  all: addressRootKey,
  list: () => [...addressRootKey, 'list'] as const,
};
