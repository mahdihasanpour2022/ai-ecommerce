'use client';
import { StarIcon } from '@/components/shared/icons/star-icon';
import { useId } from 'react';

interface StarRatingProps {
  readonly value: number;
  readonly label: string;
  onRatingChange?: (rating: number) => void;
  readOnly?: boolean;
  disabled?: boolean;
}

// نمایش امتیاز خواندنی و ورودی رادیویی بومی را با نام و وضعیت انتخاب‌شدهٔ دسترس‌پذیر یکپارچه می‌کند.
export const StarRating = ({
  value,
  label,
  onRatingChange,
  readOnly = false,
  disabled = false,
}: StarRatingProps) => {
  const inputName = useId();

  if (readOnly) {
    return (
      <div className="flex items-center gap-1" aria-label={`${label}: ${value} از ۵`}>
        {Array.from({ length: 5 }, (_, index) => {
          const starValue = index + 1;
          return (
            <StarIcon
              key={starValue}
              filled={starValue <= Math.round(value)}
              className={`size-5 ${starValue <= Math.round(value) ? 'text-yellow-400' : 'text-gray-300'}`}
            />
          );
        })}
      </div>
    );
  }

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="sr-only">{label}</legend>
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, index) => {
          const starValue = index + 1;
          const inputId = `${inputName}-${starValue}`;
          const isFilled = starValue <= value;

          return (
            <span key={starValue} className="relative inline-flex size-8 items-center justify-center">
              <input
                id={inputId}
                name={inputName}
                type="radio"
                value={starValue}
                checked={value === starValue}
                className="peer sr-only"
                aria-label={`${starValue} از ۵`}
                onChange={() => onRatingChange?.(starValue)}
              />
              <label
                htmlFor={inputId}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
              >
                <StarIcon
                  filled={isFilled}
                  className={`size-6 transition-colors ${isFilled ? 'text-yellow-400' : 'text-gray-300'}`}
                />
              </label>
            </span>
          );
        })}
      </div>
    </fieldset>
  );
};
