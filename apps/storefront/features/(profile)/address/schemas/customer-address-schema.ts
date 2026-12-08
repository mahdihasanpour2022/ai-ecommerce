import { toEnglishDigits } from '@/utils/toEnglishDigits';
import { z } from 'zod';

// متن‌های آدرس را پیش از ارسال trim و با محدودیت قرارداد Backend اعتبارسنجی می‌کند.
const requiredText = (label: string, maximum: number) =>
  z.string().trim().min(1, `${label} الزامی است.`).max(maximum, `${label} بیش از حد مجاز است.`);

const PERSIAN_TITLE_PATTERN =
  /^[0-9\u0621-\u063a\u0641-\u064a\u0660-\u0669\u0671-\u06d3\u06f0-\u06ff]+(?: [0-9\u0621-\u063a\u0641-\u064a\u0660-\u0669\u0671-\u06d3\u06f0-\u06ff]+)*$/u;

const title = requiredText('عنوان', 80).regex(
  PERSIAN_TITLE_PATTERN,
  'عنوان آدرس فقط می‌تواند شامل حروف فارسی، عدد و فاصله باشد.',
);

const numericText = (label: string, maximum: number) =>
  requiredText(label, maximum)
    .transform(toEnglishDigits)
    .pipe(z.string().regex(/^[0-9]+$/u, `${label} فقط می‌تواند شامل عدد باشد.`));

// شناسه مکان را فقط در قالب UUID پذیرفته‌شده Backend قبول می‌کند.
const locationId = (label: string) =>
  requiredText(label, 36).regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    `${label} معتبر نیست.`,
  );

// ارقام محلی کدپستی را به مقدار پایدار ASCII تبدیل می‌کند.
const postalCode = requiredText('کدپستی', 10)
  .transform(toEnglishDigits)
  .pipe(z.string().regex(/^[0-9]{10}$/u, 'کدپستی باید دقیقاً ۱۰ رقم باشد.'));

// مقدار خالی واحد را حذف و مقدار واردشده را مانند سایر متن‌ها محدود می‌کند.
const optionalUnit = z
  .union([z.literal(''), numericText('واحد', 20)])
  .transform((value) => value || undefined)
  .optional();

export const customerAddressCreateSchema = z.object({
  title,
  provinceId: locationId('استان'),
  cityId: locationId('شهر'),
  addressLine: requiredText('نشانی', 500),
  plaque: numericText('پلاک', 20),
  postalCode,
  unit: optionalUnit,
});

// ویرایش را partial نگه می‌دارد اما payload خالی را عبور نمی‌دهد.
export const customerAddressUpdateSchema = customerAddressCreateSchema
  .partial()
  .refine((values) => Object.values(values).some((value) => value !== undefined), {
    message: 'حداقل یک فیلد باید تغییر کند.',
  });

export type CustomerAddressFormInput = z.input<typeof customerAddressCreateSchema>;
export type CustomerAddressFormValues = z.output<typeof customerAddressCreateSchema>;
export type CustomerAddressUpdateFormValues = z.output<typeof customerAddressUpdateSchema>;
