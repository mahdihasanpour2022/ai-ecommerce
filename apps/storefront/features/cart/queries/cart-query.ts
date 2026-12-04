const cartRootKey = ['cart'] as const;

// دادهٔ کامل سبد و نشانگر سبک هدر را در شاخه‌های مستقل cache نگه می‌دارد تا جایگزین یکدیگر نشوند.
export const cartKeys = {
  all: cartRootKey,
  full: [...cartRootKey, 'full'] as const,
  indicator: [...cartRootKey, 'indicator'] as const,
};
