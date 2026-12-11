import { z } from 'zod';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function normalizeDigits(value: string): string {
  return value
    .trim()
    .replace(/[۰-۹]/gu, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/gu, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}

function normalizeMobile(value: string): string {
  const digits = normalizeDigits(value);
  if (/^09\d{9}$/u.test(digits)) return `+98${digits.slice(1)}`;
  if (/^00989\d{9}$/u.test(digits)) return `+${digits.slice(2)}`;
  return digits;
}

export const mobileLoginSchema = z.object({
  mobile: z
    .string()
    .transform(normalizeMobile)
    .refine((value) => /^\+989\d{9}$/u.test(value), 'شماره موبایل معتبر ایران وارد کنید.'),
});

export const otpLoginSchema = z.object({
  code: z
    .string()
    .transform(normalizeDigits)
    .refine((value) => /^\d{6}$/u.test(value), 'کد یک‌بارمصرف باید دقیقاً ۶ رقم باشد.'),
});

export type MobileLoginValues = z.infer<typeof mobileLoginSchema>;
export type OtpLoginValues = z.infer<typeof otpLoginSchema>;
