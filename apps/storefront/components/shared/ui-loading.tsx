import clsx from 'clsx';
import Image from 'next/image';
import type { HTMLAttributes } from 'react';

export interface UiLoadingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  readonly message?: string;
  readonly fullscreen?: boolean;
  readonly spinnerClassName?: string;
  readonly textClassName?: string;
}

export function UiLoading({
  className,
  spinnerClassName,
  textClassName,
  message = 'لطفا منتظر بمانید...',
  fullscreen = false,
  ...attributes
}: UiLoadingProps) {
  return (
    <div
      {...attributes}
      className={clsx(
        'flex h-screen! min-h-60! flex-col items-center justify-center gap-2 p-1 text-center sm:p-10',
        fullscreen && 'bg-background min-h-dvh',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Image
        className={clsx('h-auto w-10 sm:w-10', spinnerClassName)}
        src="/admin-loader.svg"
        width={72}
        height={72}
        alt=""
        priority={fullscreen}
      />
      <p
        className={clsx(
          'text-muted m-0 max-w-lg text-sm leading-8 font-semibold opacity-50 sm:text-xs',
          textClassName,
        )}
      >
        {message}
      </p>
    </div>
  );
}
