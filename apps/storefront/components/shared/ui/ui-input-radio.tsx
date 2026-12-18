import clsx from 'clsx';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { UiSpan } from './ui-span';

export interface UiInputRadioProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
  readonly id: string;
  readonly label?: ReactNode;
  readonly labelClassName?: string;
  readonly indicatorClassName?: string;
}

// radio عمومی، حالت بومی و label قابل‌کلیک را با استایل و focus دسترس‌پذیر یکپارچه می‌کند.
export const UiInputRadio = forwardRef<HTMLInputElement, UiInputRadioProps>(function UiInputRadio(
  { className, disabled = false, id, indicatorClassName, label, labelClassName, ...inputProps },
  ref,
) {
  if (label === undefined || label === null) {
    return (
      <input
        {...inputProps}
        ref={ref}
        id={id}
        type="radio"
        disabled={disabled}
        className={twMerge(clsx('accent-nice-red size-5', className))}
      />
    );
  }

  return (
    <label
      htmlFor={id}
      className={twMerge(
        clsx(
          'text-foreground/70 flex h-7 w-full cursor-pointer items-center justify-start gap-2 px-1 py-1 text-sm font-medium whitespace-nowrap transition-colors sm:min-h-9 sm:px-3 sm:py-1.5',
          disabled && 'cursor-not-allowed opacity-50',
          labelClassName,
        ),
      )}
    >
      <input
        {...inputProps}
        ref={ref}
        id={id}
        type="radio"
        disabled={disabled}
        className={twMerge(clsx('peer sr-only', className))}
      />
      <UiSpan
        aria-hidden="true"
        variant="style_5"
        className={twMerge(
          clsx(
            'border-foreground/50 bg-surface peer-checked:border-nice-red peer-checked:bg-nice-red/20 h-6! w-6! border peer-checked:border-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
            indicatorClassName,
          ),
        )}
      />
      <UiSpan
        variant="style_8"
        className="peer-checked:text-nice-red/90! peer-disabled:text-foreground/50!"
      >
        {label}
      </UiSpan>
    </label>
  );
});
