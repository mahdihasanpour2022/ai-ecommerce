'use client';

// در Next.js، چون Render سمت سرور انجام می‌شود، اگر فقط از Zustand استفاده کنی، وقتی صفحه لود می‌شود، کاربر لحظه‌ای تم لایت را می‌بیند و بعد ناگهان به دارک سوئیچ می‌شود (چون JS تازه در کلاینت اجرا شده).

import { useThemeStore } from '@/stores/use-theme-store';
import { useEffect, useRef } from 'react';

export const ThemeProvider = () => {
  const initialized = useRef(false);
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    // این کد فقط یک بار در کلاینت اجرا می‌شود
    if (!initialized.current) {
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.style.colorScheme = theme;
      initialized.current = true;
    }
  }, [theme]);

  return null;
};
