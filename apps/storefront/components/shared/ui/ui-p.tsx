import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { twMerge } from 'tailwind-merge';

const VARIANT_CLASSES = {
  style_1: 'w-full py-1 text-xs leading-7 sm:leading-5 font-normal text-foreground/80',
  style_2: 'text-white font-bold text-base sm:text-2xl leading-4 whitespace-nowrap',
  style_3: 'text-foreground/80! font-bold text-base sm:text-xl leading-10 whitespace-nowrap',
  style_4: 'text-base sm:text-xl text-foreground/60 font-medium pb-3',
  style_5: 'text-sm sm:text-base text-foreground/80 font-medium pb-0',
  style_6: 'text-xl text-foreground/90 font-medium',
  style_7: 'text-xs sm:text-sm text-foreground/70 font-medium sm:font-bold!',
} as const;

interface UiP_Props extends ComponentPropsWithoutRef<'p'> {
  variant?: keyof typeof VARIANT_CLASSES;
  title?: string;
}

export const UiP = ({ children, title, className, variant = 'style_1', ...props }: UiP_Props) => {
  return (
    <p className={twMerge(clsx(VARIANT_CLASSES[variant], className))} title={title} {...props}>
      {children}
    </p>
  );
};
