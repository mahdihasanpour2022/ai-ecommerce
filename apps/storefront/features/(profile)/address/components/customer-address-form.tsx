'use client';

import { UiButton, UiInputTextField, UiInputTextarea, UiSelect } from '@/components/shared/ui';
import { validatePlainText } from '@e-commerce/plain-text-security';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { useGetCities } from '../hooks/use-get-cities';
import { useGetProvinces } from '../hooks/use-get-provinces';
import type { CustomerAddress } from '../interfaces/customer-address';
import {
  customerAddressCreateSchema,
  customerAddressUpdateSchema,
  type CustomerAddressFormInput,
  type CustomerAddressUpdateFormValues,
} from '../schemas/customer-address-schema';

interface CustomerAddressFormProps {
  readonly address?: CustomerAddress;
  readonly pending?: boolean;
  readonly onSubmit: (values: CustomerAddressUpdateFormValues) => void | Promise<void>;
}

const EMPTY_ADDRESS_FORM_VALUES: CustomerAddressFormInput = {
  title: '',
  provinceId: '',
  cityId: '',
  addressLine: '',
  plaque: '',
  postalCode: '',
  unit: '',
};

// فرم مشترک آدرس را برای ایجاد و ویرایش با اعتبارسنجی زنده فراهم می‌کند.
export function CustomerAddressForm({
  address,
  pending = false,
  onSubmit,
}: CustomerAddressFormProps) {
  const provincesQuery = useGetProvinces();
  const form = useForm<CustomerAddressFormInput, unknown, CustomerAddressUpdateFormValues>({
    resolver: zodResolver(address ? customerAddressUpdateSchema : customerAddressCreateSchema),
    mode: 'onChange',
    defaultValues: address
      ? {
          title: address.title,
          provinceId: address.provinceId,
          cityId: address.cityId,
          addressLine: address.addressLine,
          plaque: address.plaque,
          postalCode: address.postalCode,
          unit: address.unit ?? '',
        }
      : {
          ...EMPTY_ADDRESS_FORM_VALUES,
        },
  });
  const provinceId = useWatch({ control: form.control, name: 'provinceId' }) ?? '';
  const citiesQuery = useGetCities(provinceId);
  const errors = form.formState.errors;
  const submitting = pending || form.formState.isSubmitting;

  // ارسال را تا پایان درخواست قبلی تک‌مرحله‌ای نگه می‌دارد.
  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const securityResult = validatePlainText(form.getValues('addressLine'));
    if (!securityResult.valid) {
      form.reset(EMPTY_ADDRESS_FORM_VALUES);
      toast.error('نشانی شامل محتوای غیرمجاز است.');
      form.setFocus('addressLine');
      return;
    }
    await form.handleSubmit((values) =>
      onSubmit({ ...values, addressLine: securityResult.value }),
    )(event);
  };

  return (
    <form
      noValidate
      aria-busy={submitting}
      onSubmit={submitForm}
      className="grid w-full grid-cols-1 gap-5 pt-4 md:grid-cols-4"
    >
      <UiInputTextField
        id="address-title"
        label="عنوان آدرس"
        type="text"
        containerClassName="col-span-4!"
        required
        disabled={submitting}
        errorMessage={errors.title?.message}
        {...form.register('title')}
      />
      <Controller
        control={form.control}
        name="provinceId"
        render={({ field }) => (
          <UiSelect
            value={field.value}
            className="col-span-4 md:col-span-2!"
            onValueChange={(value) => {
              field.onChange(value);
              form.setValue('cityId', '', { shouldValidate: true, shouldDirty: true });
            }}
          >
            <UiSelect.Label label_variant="style_1" required>
              استان
            </UiSelect.Label>
            <UiSelect.Trigger
              ref={field.ref}
              disabled={submitting}
              onBlur={field.onBlur}
              aria-invalid={Boolean(errors.provinceId)}
              aria-describedby={errors.provinceId ? 'province-error' : undefined}
              className="border-foreground/20 bg-background min-h-11 w-full rounded-lg border px-3 text-right"
            >
              {provincesQuery.data?.result.find((item) => item.id === field.value)?.name ??
                'انتخاب استان'}
            </UiSelect.Trigger>
            <UiSelect.Content className='rounded-r-lg! rounded-l-none!'>
              {provincesQuery.data?.result.map((province) => (
                <UiSelect.Option key={province.id} value={province.id}>
                  {province.name}
                </UiSelect.Option>
              ))}
            </UiSelect.Content>
            {errors.provinceId && (
              <p id="province-error" role="alert" className="text-nice-red text-xs">
                {errors.provinceId.message}
              </p>
            )}
          </UiSelect>
        )}
      />
      <Controller
        control={form.control}
        name="cityId"
        render={({ field }) => (
          <UiSelect
            value={field.value}
            onValueChange={field.onChange}
            className="col-span-4 md:col-span-2!"
          >
            <UiSelect.Label label_variant="style_1" required>
              شهر
            </UiSelect.Label>
            <UiSelect.Trigger
              ref={field.ref}
              disabled={!provinceId || submitting}
              onBlur={field.onBlur}
              aria-invalid={Boolean(errors.cityId)}
              aria-describedby={errors.cityId ? 'city-error' : undefined}
              className="border-foreground/20 bg-background min-h-11 w-full rounded-lg border px-3 text-right"
            >
              {citiesQuery.data?.result.find((item) => item.id === field.value)?.name ??
                'انتخاب شهر'}
            </UiSelect.Trigger>
            <UiSelect.Content className='rounded-r-lg! rounded-l-none!'>
              {citiesQuery.data?.result.map((city) => (
                <UiSelect.Option key={city.id} value={city.id}>
                  {city.name}
                </UiSelect.Option>
              ))}
            </UiSelect.Content>
            {errors.cityId && (
              <p id="city-error" role="alert" className="text-nice-red text-xs">
                {errors.cityId.message}
              </p>
            )}
          </UiSelect>
        )}
      />
      <UiInputTextarea
        id="address-line"
        label="نشانی"
        required
        disabled={submitting}
        containerClassName="col-span-4!"
        errorMessage={errors.addressLine?.message}
        {...form.register('addressLine')}
      />
      <UiInputTextField
        id="address-plaque"
        label="پلاک"
        type="text"
        inputMode="numeric"
        maxLength={5}
        required
        disabled={submitting}
        containerClassName="col-span-4 md:col-span-1"
        errorMessage={errors.plaque?.message}
        {...form.register('plaque')}
      />
      <UiInputTextField
        id="address-unit"
        label="واحد"
        type="text"
        inputMode="numeric"
        maxLength={5}
        disabled={submitting}
        containerClassName="col-span-4 md:col-span-1"
        errorMessage={errors.unit?.message}
        {...form.register('unit')}
      />
      <UiInputTextField
        id="address-postal-code"
        label="کدپستی"
        type="text"
        inputMode="numeric"
        required
        containerClassName="col-span-4 md:col-span-2"
        disabled={submitting}
        errorMessage={errors.postalCode?.message}
        {...form.register('postalCode')}
      />
      <UiButton
        type="submit"
        loading={submitting}
        disabled={submitting}
        variant="style_5"
        size="medium"
        className="col-span-4! min-h-11 w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? 'در حال ثبت…' : address ? 'ویرایش آدرس' : 'ثبت آدرس'}
      </UiButton>
    </form>
  );
}
