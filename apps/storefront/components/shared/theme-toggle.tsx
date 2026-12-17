'use client';

import { SunIcon } from '@/components/shared/icons/sun-icon';
import { UiButton } from './ui';
import { MoonIcon } from './icons/moon-icon';
import { useThemeStore } from '@/stores/use-theme-store';


export function ThemeStoreToggle() {
  const { setTheme, theme } = useThemeStore();
  const dark = theme === 'dark';
  const accessibleName = dark ? 'فعال‌کردن حالت روشن' : 'فعال‌کردن حالت تاریک';

  return (
    <UiButton
      variant="theme"
      size="icon"
      aria-label={accessibleName}
      aria-pressed={dark}
      title={accessibleName}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      {dark ? (
        <SunIcon className="size-4 transition-transform duration-200" />
      ) : (
        <MoonIcon className="size-4 transition-transform duration-200" />
      )}
    </UiButton>
  );
}
