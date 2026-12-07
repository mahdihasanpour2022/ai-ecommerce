import { z } from 'zod';

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} الزامی است.`);

// قالب کدپستی را مطابق قرارداد ورودی آدرس محدود می‌کند.
const postalCode = requiredText('کدپستی').regex(/^\d{10}$/, 'کدپستی باید ۱۰ رقم باشد.');

export const customerAddressCreateSchema = z.object({
  title: requiredText('عنوان'),
  provinceId: requiredText('استان'),
  cityId: requiredText('شهر'),
  addressLine: requiredText('نشانی'),
  plaque: requiredText('پلاک'),
  postalCode,
  unit: z.string().optional(),
});

export const customerAddressUpdateSchema = customerAddressCreateSchema.partial().extend({
  title: z.string().trim().min(1, 'عنوان نمی‌تواند خالی باشد.').optional(),
  provinceId: z.string().trim().min(1, 'استان نمی‌تواند خالی باشد.').optional(),
  cityId: z.string().trim().min(1, 'شهر نمی‌تواند خالی باشد.').optional(),
  addressLine: z.string().trim().min(1, 'نشانی نمی‌تواند خالی باشد.').optional(),
  plaque: z.string().trim().min(1, 'پلاک نمی‌تواند خالی باشد.').optional(),
  postalCode: z.string().trim().min(1, 'کدپستی نمی‌تواند خالی باشد.').regex(/^\d{10}$/, 'کدپستی باید ۱۰ رقم باشد.').optional(),
  unit: z.string().optional(),
});

export type CustomerAddressFormValues = z.infer<typeof customerAddressCreateSchema>;
export type CustomerAddressFormInput = {
  title: string;
  provinceId: string;
  cityId: string;
  addressLine: string;
  plaque: string;
  postalCode: string;
  unit?: string;
};
