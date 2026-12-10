'use client';

import clsx from 'clsx';
import { type ComponentProps, useCallback, useEffect } from 'react';
import { ModalWrapper, Reoverlay, type ModalCloseEvent } from 'reoverlay';

type StorefrontModalWrapperProps = Omit<ComponentProps<typeof ModalWrapper>, 'animation'> & {
  readonly desktopFullscreen?: boolean;
  readonly preventOutsideClose?: boolean;
};

let activeScrollLocks = 0;
let lockedScrollPosition = { x: 0, y: 0 };
let previousDocumentOverflow = '';
let previousDocumentOverscrollBehavior = '';
let previousBodyStyles = {
  left: '',
  overflow: '',
  position: '',
  top: '',
  width: '',
};

// اسکرول صفحهٔ پشت مودال را با پشتیبانی از مودال‌های هم‌زمان قفل و موقعیت قبلی را بازیابی می‌کند.
function lockBackgroundScroll(): () => void {
  activeScrollLocks += 1;
  if (activeScrollLocks === 1) {
    const root = document.documentElement;
    const body = document.body;
    lockedScrollPosition = { x: window.scrollX, y: window.scrollY };
    previousDocumentOverflow = root.style.overflow;
    previousDocumentOverscrollBehavior = root.style.overscrollBehavior;
    previousBodyStyles = {
      left: body.style.left,
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
    };

    root.style.overflow = 'hidden';
    root.style.overscrollBehavior = 'none';
    body.style.left = `-${lockedScrollPosition.x}px`;
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${lockedScrollPosition.y}px`;
    body.style.width = '100%';
  }

  return () => {
    activeScrollLocks = Math.max(0, activeScrollLocks - 1);
    if (activeScrollLocks > 0) return;

    const root = document.documentElement;
    const body = document.body;
    root.style.overflow = previousDocumentOverflow;
    root.style.overscrollBehavior = previousDocumentOverscrollBehavior;
    body.style.left = previousBodyStyles.left;
    body.style.overflow = previousBodyStyles.overflow;
    body.style.position = previousBodyStyles.position;
    body.style.top = previousBodyStyles.top;
    body.style.width = previousBodyStyles.width;
    window.scrollTo(lockedScrollPosition.x, lockedScrollPosition.y);
  };
}

// ساختار واکنش‌گرای همهٔ مودال‌های Storefront را در موبایل Bottom Sheet و در نمایشگرهای بزرگ‌تر وسط‌چین می‌کند.
export function StorefrontModalWrapper({
  wrapperClassName,
  contentContainerClassName,
  desktopFullscreen = false,
  onClose,
  preventOutsideClose = false,
  ...props
}: StorefrontModalWrapperProps) {
  useEffect(() => lockBackgroundScroll(), []);

  // کلیک backdrop را در صورت درخواست نادیده می‌گیرد و رفتار پیش‌فرض بستن Reoverlay را حفظ می‌کند.
  const handleClose = useCallback(
    (event: ModalCloseEvent) => {
      if (preventOutsideClose && event.type === 'click') return;
      if (onClose) {
        onClose(event);
        return;
      }
      Reoverlay.hideModal();
    },
    [onClose, preventOutsideClose],
  );

  return (
    <ModalWrapper
      {...props}
      animation="slideUp"
      onClose={handleClose}
      wrapperClassName={clsx(
        wrapperClassName,
        'items-end! p-0! sm:items-center!',
        desktopFullscreen ? 'sm:p-0!' : 'sm:p-6!',
      )}
      contentContainerClassName={clsx(
        contentContainerClassName,
        'w-full! rounded-t-2xl! rounded-b-none!',
        desktopFullscreen
          ? 'sm:h-dvh! sm:max-w-none! sm:rounded-none!'
          : 'sm:rounded-2xl!',
      )}
    />
  );
}
