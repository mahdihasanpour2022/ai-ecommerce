import { z } from 'zod';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

// نام جست‌وجو را با همان قرارداد canonical سمت Backend آماده می‌کند.
function normalizeName(value: string): string {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ');
}

// قالب‌های معتبر موبایل ایران را بدون پذیرش جداکننده یا نویسه اضافی canonical می‌کند.
function normalizeMobile(value: string): string {
  const digits = value
    .trim()
    .replace(/[۰-۹]/gu, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/gu, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
  if (/^09\d{9}$/u.test(digits)) return `+98${digits.slice(1)}`;
  if (/^00989\d{9}$/u.test(digits)) return `+${digits.slice(2)}`;
  return digits;
}

const optionalNameFilter = z
  .string()
  .transform(normalizeName)
  .refine((value) => Array.from(value).length <= 50, 'نام حداکثر ۵۰ نویسه است.');

const optionalMobileFilter = z
  .string()
  .transform(normalizeMobile)
  .refine(
    (value) => value === '' || /^\+989\d{9}$/u.test(value),
    'فرمت شماره موبایل مجاز نیست.',
  );

export const customerFilterSchema = z.object({
  firstName: optionalNameFilter,
  lastName: optionalNameFilter,
  mobile: optionalMobileFilter,
});

export type CustomerFilterFormValues = z.input<typeof customerFilterSchema>;
