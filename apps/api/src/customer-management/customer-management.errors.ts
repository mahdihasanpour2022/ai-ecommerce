import { HttpException } from '@nestjs/common';

const VALIDATION_MESSAGE = 'اطلاعات درخواست معتبر نیست.';

export class CustomerManagementError extends Error {
  readonly statusCode = 400;
  readonly code = 'VALIDATION_FAILED';

  constructor(readonly details: readonly string[] = []) {
    super(VALIDATION_MESSAGE);
    this.name = 'CustomerManagementError';
  }
}

// خطای اعتبارسنجی را با قرارداد یکسان API به HTTP تبدیل می‌کند.
export function toCustomerManagementHttpException(
  error: CustomerManagementError,
): HttpException {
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
