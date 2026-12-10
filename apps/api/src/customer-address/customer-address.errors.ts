import { HttpException } from '@nestjs/common';

const CUSTOMER_ADDRESS_ERROR = {
  VALIDATION_FAILED: {
    statusCode: 400,
    message: 'اطلاعات آدرس معتبر نیست.',
  },
  LOCATION_MISMATCH: {
    statusCode: 400,
    message: 'شهر انتخاب‌شده متعلق به استان انتخاب‌شده نیست.',
  },
  ADDRESS_NOT_FOUND: {
    statusCode: 404,
    message: 'آدرس مورد نظر یافت نشد.',
  },
  ADDRESS_LIMIT_REACHED: {
    statusCode: 409,
    message: 'حداکثر سه آدرس قابل ثبت است.',
  },
  DEFAULT_ADDRESS_CANNOT_BE_DELETED: {
    statusCode: 409,
    message: 'آدرس پیش‌فرض قابل حذف نیست. ابتدا آدرس دیگری را پیش‌فرض کنید.',
  },
} as const;

export type CustomerAddressErrorCode = keyof typeof CUSTOMER_ADDRESS_ERROR;

export class CustomerAddressError extends Error {
  readonly statusCode: number;

  constructor(
    readonly code: CustomerAddressErrorCode,
    readonly details: readonly string[] = [],
  ) {
    const definition = CUSTOMER_ADDRESS_ERROR[code];
    super(definition.message);
    this.name = 'CustomerAddressError';
    this.statusCode = definition.statusCode;
  }
}

// خطای اعتبارسنجی آدرس را بدون بازتاب ورودی نامعتبر به envelope عمومی HTTP تبدیل می‌کند.
export function toCustomerAddressHttpException(error: CustomerAddressError): HttpException {
  return new HttpException(
    {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      details: [...error.details],
    },
    error.statusCode,
  );
}
