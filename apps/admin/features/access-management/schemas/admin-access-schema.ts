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

const PERSIAN_NAME_PATTERN = /^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]+(?:[ ‌][آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]+)*$/u;

const persianName = (label: string) => z
  .string()
  .transform((value) => value.trim().replace(/\s+/gu, ' '))
  .pipe(
    z
      .string()
      .min(1, `${label} را وارد کنید.`)
      .max(50, `${label} نمی‌تواند بیشتر از ۵۰ نویسه باشد.`)
      .regex(PERSIAN_NAME_PATTERN, `${label} باید فقط با حروف فارسی نوشته شود.`),
  );

export const adminAccessSchema = z.object({
  firstName: persianName('نام'),
  lastName: persianName('نام خانوادگی'),
  mobile: z
    .string()
    .transform(normalizeMobile)
    .refine((value) => /^\+989\d{9}$/u.test(value), 'شماره موبایل معتبر ایران وارد کنید.'),
});

export type AdminAccessFormValues = z.infer<typeof adminAccessSchema>;
