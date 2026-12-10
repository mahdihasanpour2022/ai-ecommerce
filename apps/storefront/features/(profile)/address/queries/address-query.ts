const addressRootKey = ['customer-addresses'] as const;

export const addressKeys = {
  all: addressRootKey,
  list: () => [...addressRootKey, 'list'] as const,
};

export const addressMutationKeys = {
  create: () => [...addressRootKey, 'create'] as const,
  setDefault: () => [...addressRootKey, 'set-default'] as const,
};
