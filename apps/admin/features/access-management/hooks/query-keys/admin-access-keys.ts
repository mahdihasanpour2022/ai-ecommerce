export const adminAccessKeys = {
  all: ['admin-access'] as const,
  list: () => ['admin-access', 'list'] as const,
} as const;
