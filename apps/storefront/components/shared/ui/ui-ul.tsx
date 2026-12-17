'use client';

import clsx from 'clsx';
import { ReactNode } from 'react';

const UI_VARIANT_CLASSES = {
  style_1: 'flex flex-col items-start justify-start gap-px list-disc!',
} as const;

interface UiUlProps {
  children: ReactNode;
  className?: string;
  variant?: keyof typeof UI_VARIANT_CLASSES;
}

export const UiUl = ({ children, variant = 'style_1', className }: UiUlProps) => {
  return (
    <ul className={clsx('m-0 list-none p-0', UI_VARIANT_CLASSES[variant], className)}>
      {children}
    </ul>
  );
};

const LI_VARIANT_CLASSES = {
  style_1:
    'text-foreground/60 border-foreground/10 w-full border-b py-2 leading-6 font-medium underline decoration-solid text-xs md:text-sm xl:text-base',
} as const;

interface UiLiProps {
  children: ReactNode;
  className?: string;
  variant?: keyof typeof LI_VARIANT_CLASSES;
}

export const UiLi = ({ children, variant = 'style_1', className }: UiLiProps) => {
  return <li className={clsx('list-item', LI_VARIANT_CLASSES[variant], className)}>{children}</li>;
};

UiUl.Item = UiLi;
