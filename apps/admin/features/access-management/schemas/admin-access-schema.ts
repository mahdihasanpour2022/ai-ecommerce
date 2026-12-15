import { z } from 'zod';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function normalizeMobile(value: string): string {
  const digits = value
    .trim()
    .replace(/[۰-۹]/gu, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/gu, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
  if (/^09\d{9}$/u.test(digits)) return `+98${digits.slice(1)}`;
  if (/^00989\d{9}$/u.test(digits)) return `+${digits.slice(2)}`;
  return digits;
}

export const adminAccessSchema = z.object({
  mobile: z
    .string()
    .transform(normalizeMobile)
    .refine((value) => /^\+989\d{9}$/u.test(value), 'شماره موبایل معتبر ایران وارد کنید.'),
});

export type AdminAccessFormValues = z.infer<typeof adminAccessSchema>;
