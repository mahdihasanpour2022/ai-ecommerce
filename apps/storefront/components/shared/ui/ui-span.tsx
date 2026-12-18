import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { twMerge } from 'tailwind-merge';

const VARIANT_CLASSES = {
  style_1: 'py-1 text-xs leading-5 font-normal text-foreground/70',
  style_2: 'text-sm sm:text-sm text-foreground/50 font-medium leading-4',
  style_3: 'text-foreground/30 w-fit text-sm line-through',
  style_4: 'text-white w-fit text-[10px] sm:text-xs bg-nice-red px-1.5 py-0.5 rounded-2xl',
  style_5: ' text-foreground/80 w-fit text-xs sm:text-base pt-0.5 rounded-2xl font-bold',
  style_6: 'py-0 whitespace-normal text-foreground/40! text-xs! leading-5 font-normal',
  style_7: 'py-0  text-foreground/40! text-2xs sm:text-xs leading-5 font-normal w-fit',
  style_8: 'text-xs font-medium text-foreground/70 sm:text-sm',
  style_9: 'text-xs font-medium text-foreground/10',
  style_10: ' text-foreground/70 w-fit text-xs sm:text-base pt-0.5 font-semibold',
  style_11: 'rounded-full! border border-foreground/5',
  style_12: 'text-xs sm:text-sm font-medium text-foreground/70 px-2 py-1',
  style_13: 'text-nice-green font-bold text-2xs sm:text-xs py-0 ',
  style_14: 'text-sm font-bold text-foreground/50 px-2 py-1 ',
  style_15: 'text-sm sm:text-base',
  style_16: 'py-0 whitespace-normal text-foreground/30! text-2xs leading-5 font-normal',
  style_17:
    'bg-nice-red inline-flex items-center justify-center rounded-full border-2 border-white text-xs leading-none text-white',
  style_18:
    'text-base leading-4 text-foreground/60 pb-2 h-full border-b-2 hover:border-nice-red border-nice-red/0',
} as const;

interface UiSpanProps extends ComponentPropsWithoutRef<'span'> {
  variant?: keyof typeof VARIANT_CLASSES;
}

export const UiSpan = ({ children, className, variant = 'style_1', ...props }: UiSpanProps) => {
  return (
    <span
      className={twMerge(clsx('w-fit whitespace-nowrap', VARIANT_CLASSES[variant], className))}
      {...props}
    >
      {children}
    </span>
  );
};
