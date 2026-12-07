'use client';

import { UiButton, UiInputTextField, UiInputTextarea, UiSelect } from '@/components/shared/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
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

// فرم مشترک آدرس را برای ایجاد و ویرایش با اعتبارسنجی زنده فراهم می‌کند.
export function CustomerAddressForm({
  address,
  pending = false,
  onSubmit,
}: CustomerAddressFormProps) {
  const provincesQuery = useGetProvinces();
  const form = useForm<
    CustomerAddressFormInput,
    unknown,
    CustomerAddressUpdateFormValues
  >({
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
          title: '',
          provinceId: '',
          cityId: '',
          addressLine: '',
          plaque: '',
          postalCode: '',
          unit: '',
        },
  });
  const provinceId = useWatch({ control: form.control, name: 'provinceId' }) ?? '';
  const citiesQuery = useGetCities(provinceId);
  const errors = form.formState.errors;
  const submitting = pending || form.formState.isSubmitting;

  // ارسال را تا پایان درخواست قبلی تک‌مرحله‌ای نگه می‌دارد.
  const submitForm = form.handleSubmit(async (values) => {
    if (submitting) return;
    await onSubmit(values);
  });

  return (
    <form
      noValidate
      aria-busy={submitting}
      onSubmit={submitForm}
      className="grid w-full grid-cols-1 gap-5 md:grid-cols-2"
    >
      <UiInputTextField
        id="address-title"
        label="عنوان آدرس"
        type="text"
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
            onValueChange={(value) => {
              field.onChange(value);
              form.setValue('cityId', '', { shouldValidate: true, shouldDirty: true });
            }}
          >
            <label className="mb-2 block text-sm" htmlFor="province-select">
              استان *
            </label>
            <UiSelect.Trigger
              ref={field.ref}
              id="province-select"
              disabled={submitting}
              onBlur={field.onBlur}
              aria-invalid={Boolean(errors.provinceId)}
              aria-describedby={errors.provinceId ? 'province-error' : undefined}
              className="border-foreground/20 bg-background text-foreground min-h-11 w-full rounded-lg border px-3 text-right"
            >
              {provincesQuery.data?.result.find((item) => item.id === field.value)?.name ??
                'انتخاب استان'}
            </UiSelect.Trigger>
            <UiSelect.Content>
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
          <UiSelect value={field.value} onValueChange={field.onChange}>
            <label className="mb-2 block text-sm" htmlFor="city-select">
              شهر *
            </label>
            <UiSelect.Trigger
              ref={field.ref}
              id="city-select"
              disabled={!provinceId || submitting}
              onBlur={field.onBlur}
              aria-invalid={Boolean(errors.cityId)}
              aria-describedby={errors.cityId ? 'city-error' : undefined}
              className="border-foreground/20 bg-background text-foreground min-h-11 w-full rounded-lg border px-3 text-right disabled:opacity-50"
            >
              {citiesQuery.data?.result.find((item) => item.id === field.value)?.name ?? 'انتخاب شهر'}
            </UiSelect.Trigger>
            <UiSelect.Content>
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
        errorMessage={errors.addressLine?.message}
        {...form.register('addressLine')}
      />
      <UiInputTextField
        id="address-plaque"
        label="پلاک"
        type="text"
        required
        disabled={submitting}
        errorMessage={errors.plaque?.message}
        {...form.register('plaque')}
      />
      <UiInputTextField
        id="address-postal-code"
        label="کدپستی"
        type="text"
        inputMode="numeric"
        required
        disabled={submitting}
        errorMessage={errors.postalCode?.message}
        {...form.register('postalCode')}
      />
      <UiInputTextField
        id="address-unit"
        label="واحد"
        type="text"
        disabled={submitting}
        errorMessage={errors.unit?.message}
        {...form.register('unit')}
      />
      <UiButton
        type="submit"
        loading={submitting}
        disabled={submitting}
        className="min-h-11 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? 'در حال ثبت…' : address ? 'ویرایش آدرس' : 'ثبت آدرس'}
      </UiButton>
    </form>
  );
}
