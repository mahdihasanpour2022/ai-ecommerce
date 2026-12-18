'use client';

import { AppRoutes } from '@/constants/appRoues';
import { getDeviceInfo, VIEWPORT_MEDIA_QUERIES } from '@/utils/getDeviceInfo';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';

function subscribeToViewport(onChange: () => void) {
  const mediaQuery = window.matchMedia(VIEWPORT_MEDIA_QUERIES.tablet);
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
}

function getViewportSnapshot() {
  return getDeviceInfo().viewport?.size !== 'mobile';
}

function getServerViewportSnapshot() {
  return null;
}

export function CategoriesViewportGuard({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const isAboveMobile = useSyncExternalStore(
    subscribeToViewport,
    getViewportSnapshot,
    getServerViewportSnapshot,
  );

  useEffect(() => {
    if (isAboveMobile) router.replace(AppRoutes.home);
  }, [isAboveMobile, router]);

  return isAboveMobile === false ? children : null;
}
