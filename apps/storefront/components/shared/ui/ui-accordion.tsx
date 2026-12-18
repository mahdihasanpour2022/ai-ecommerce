'use client';

import { ChevronIcon } from '@/components/shared/icons/chevron-icon';
import clsx, { type ClassValue } from 'clsx';
import React, { createContext, type ReactNode, useContext, useId, useState } from 'react';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AccordionContextType {
  activeIds: string[];
  idPrefix: string;
  toggle: (id: string) => void;
}

const AccordionContext = createContext<AccordionContextType | undefined>(undefined);

const ACCARDION_VARIANT_CLASSES = {
  style_1: 'w-full sm:w-1/2!',
  style_2: '',
} as const;

interface AccordionProps {
  children: ReactNode;
  allowMultiple?: boolean;
  className?: string;
  variant?: keyof typeof ACCARDION_VARIANT_CLASSES;
}

export const UiAccordion = ({
  children,
  allowMultiple = false,
  variant = 'style_1',
  className,
}: AccordionProps) => {
  const idPrefix = useId();
  const [activeIds, setActiveIds] = useState<string[]>([]);

  const toggle = (id: string) => {
    setActiveIds((prev) => {
      if (allowMultiple) {
        return prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id];
      } else {
        return prev.includes(id) ? [] : [id];
      }
    });
  };

  return (
    <AccordionContext.Provider value={{ activeIds, idPrefix, toggle }}>
      <div className={cn('w-full', ACCARDION_VARIANT_CLASSES[variant], className)}>{children}</div>
    </AccordionContext.Provider>
  );
};

const ACCARDION_ITEM_VARIANT_CLASSES = {
  style_1: 'flex flex-col items-start justify-start gap-1',
  style_2: '',
} as const;

interface AccordionItemProps {
  id: string;
  children: ReactNode;
  className?: string;
  variant?: keyof typeof ACCARDION_ITEM_VARIANT_CLASSES;
}

export const AccordionItem = ({
  id,
  children,
  variant = 'style_1',
  className,
}: AccordionItemProps) => {
  return (
    <div className={cn('py-1', ACCARDION_ITEM_VARIANT_CLASSES[variant], className)} data-id={id}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement<{ id: string }>(child)) {
          return React.cloneElement(child, { id });
        }
        return child;
      })}
    </div>
  );
};

const ACCARDION_TRIGGER_VARIANT_CLASSES = {
  style_1: 'border-foreground/40 text-foreground/40 border-b text-xs sm:text-sm cursor-pointer',
  style_2: '',
} as const;

interface AccordionTriggerProps {
  id: string;
  children: ReactNode;
  className?: string;
  variant?: keyof typeof ACCARDION_TRIGGER_VARIANT_CLASSES;
}

export const AccordionTrigger = ({
  id,
  children,
  variant = 'style_1',
  className,
}: AccordionTriggerProps) => {
  const context = useContext(AccordionContext);
  if (!context) throw new Error('AccordionTrigger must be used within Accordion');

  const isActive = context.activeIds.includes(id);
  const itemId = `${context.idPrefix}-${encodeURIComponent(id)}`;

  return (
    <button
      type="button"
      id={`${itemId}-trigger`}
      aria-expanded={isActive}
      aria-controls={`${itemId}-panel`}
      onClick={() => context.toggle(id)}
      className={cn(
        'flex w-full items-center justify-between p-2 text-right transition-all sm:p-4',
        isActive ? 'text-nice-red/80! border-nice-red/80! font-bold!' : 'bg-white hover:bg-gray-50',
        ACCARDION_TRIGGER_VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className={cn('transition-transform duration-200', isActive ? 'rotate-180' : '')}
      >
        <ChevronIcon direction="down" className="h-4 w-4 sm:h-5 sm:w-5" />
      </span>
    </button>
  );
};

const ACCARDION_CONTENT_VARIANT_CLASSES = {
  style_1: 'text-foreground/60 px-1 py-2 text-xs font-medium sm:text-base',
  style_2: 'text-foreground/60 px-1 py-2 text-xs font-medium sm:text-sm',
} as const;

interface AccordionContentProps {
  id: string;
  children: ReactNode;
  className?: string;
  variant?: keyof typeof ACCARDION_CONTENT_VARIANT_CLASSES;
}

export const AccordionContent = ({
  id,
  children,
  variant = 'style_1',
  className,
}: AccordionContentProps) => {
  const context = useContext(AccordionContext);
  if (!context) throw new Error('AccordionContent must be used within Accordion');

  const isActive = context.activeIds.includes(id);

  const itemId = `${context.idPrefix}-${encodeURIComponent(id)}`;
  return (
    <div
      id={`${itemId}-panel`}
      role="region"
      aria-labelledby={`${itemId}-trigger`}
      hidden={!isActive}
      className={
        isActive
          ? cn('overflow-hidden', ACCARDION_CONTENT_VARIANT_CLASSES[variant], className)
          : undefined
      }
    >
      {isActive && <div className={className}>{children}</div>}
    </div>
  );
};

UiAccordion.Item = AccordionItem;
UiAccordion.Trigger = AccordionTrigger;
UiAccordion.Content = AccordionContent;
