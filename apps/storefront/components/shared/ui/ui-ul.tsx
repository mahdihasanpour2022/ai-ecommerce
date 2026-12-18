import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { twMerge } from 'tailwind-merge';

const UI_VARIANT_CLASSES = {
  style_1: 'flex flex-col items-start justify-start gap-px list-disc!',
  style_2: 'flex flex-col items-start justify-start gap-2',
} as const;

interface UiUlProps extends ComponentPropsWithoutRef<'ul'> {
  variant?: keyof typeof UI_VARIANT_CLASSES;
}

export const UiUl = ({ variant = 'style_1', className, ...attributes }: UiUlProps) => {
  return (
    <ul
      className={twMerge(clsx('m-0 list-none p-0', UI_VARIANT_CLASSES[variant], className))}
      {...attributes}
    />
  );
};

const LI_VARIANT_CLASSES = {
  style_1:
    'text-foreground/60 border-foreground/10 w-full border-b py-2 leading-6 font-medium underline decoration-solid text-xs md:text-sm xl:text-base',
  style_2: '',
} as const;

interface UiLiProps extends ComponentPropsWithoutRef<'li'> {
  variant?: keyof typeof LI_VARIANT_CLASSES;
}

export const UiLi = ({ variant = 'style_1', className, ...attributes }: UiLiProps) => {
  return (
    <li
      className={twMerge(clsx('list-item', LI_VARIANT_CLASSES[variant], className))}
      {...attributes}
    />
  );
};

UiUl.Item = UiLi;
