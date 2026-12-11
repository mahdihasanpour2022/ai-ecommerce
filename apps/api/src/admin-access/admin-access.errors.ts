import { HttpException } from '@nestjs/common';

export type AdminAccessErrorCode =
  | 'ADMIN_ACCESS_ALREADY_EXISTS'
  | 'ADMIN_ACCESS_NOT_FOUND'
  | 'SUPER_ADMIN_OPERATION_RESTRICTED'
  | 'VALIDATION_FAILED';

const ERROR_DETAILS: Record<
  AdminAccessErrorCode,
  { readonly statusCode: number; readonly message: string }
> = {
  ADMIN_ACCESS_ALREADY_EXISTS: {
    statusCode: 409,
    message: 'این شماره موبایل هم‌اکنون دسترسی فعال دارد.',
  },
  ADMIN_ACCESS_NOT_FOUND: {
    statusCode: 404,
    message: 'دسترسی ادمین موردنظر یافت نشد.',
  },
  SUPER_ADMIN_OPERATION_RESTRICTED: {
    statusCode: 409,
    message: 'لغو دسترسی سوپر ادمین از این بخش مجاز نیست.',
  },
  VALIDATION_FAILED: {
    statusCode: 400,
    message: 'اطلاعات درخواست معتبر نیست.',
  },
};

export class AdminAccessError extends Error {
  readonly statusCode: number;

  constructor(readonly code: AdminAccessErrorCode) {
    const details = ERROR_DETAILS[code];
    super(details.message);
    this.name = 'AdminAccessError';
    this.statusCode = details.statusCode;
  }
}

export function toAdminAccessHttpException(error: AdminAccessError): HttpException {
  return new HttpException(
    {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      details: [],
    },
    error.statusCode,
  );
}
