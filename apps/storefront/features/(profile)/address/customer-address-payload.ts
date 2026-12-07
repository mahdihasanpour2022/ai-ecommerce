import type { CustomerAddressInput, CustomerAddressUpdate } from './interfaces/customer-address';
import {
  customerAddressCreateSchema,
  type CustomerAddressUpdateFormValues,
} from './schemas/customer-address-schema';

// خروجی فرم ثبت را بدون property اختیاریِ undefined به قرارداد درخواست تبدیل می‌کند.
export function toCreateCustomerAddressPayload(
  values: CustomerAddressUpdateFormValues,
): CustomerAddressInput {
  const parsedValues = customerAddressCreateSchema.parse(values);

  return {
    title: parsedValues.title,
    provinceId: parsedValues.provinceId,
    cityId: parsedValues.cityId,
    addressLine: parsedValues.addressLine,
    plaque: parsedValues.plaque,
    postalCode: parsedValues.postalCode,
    ...(parsedValues.unit === undefined ? {} : { unit: parsedValues.unit }),
  };
}

// فقط فیلدهای تعریف‌شده را وارد payload ویرایش می‌کند تا معنای optional دقیق بماند.
export function toUpdateCustomerAddressPayload(
  values: CustomerAddressUpdateFormValues,
): CustomerAddressUpdate {
  return {
    ...(values.title === undefined ? {} : { title: values.title }),
    ...(values.provinceId === undefined ? {} : { provinceId: values.provinceId }),
    ...(values.cityId === undefined ? {} : { cityId: values.cityId }),
    ...(values.addressLine === undefined ? {} : { addressLine: values.addressLine }),
    ...(values.plaque === undefined ? {} : { plaque: values.plaque }),
    ...(values.postalCode === undefined ? {} : { postalCode: values.postalCode }),
    ...(values.unit === undefined ? {} : { unit: values.unit }),
  };
}
