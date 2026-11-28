import { HttpException } from '@nestjs/common';

const REVIEW_ERROR = {
  PRODUCT_NOT_FOUND: { statusCode: 404, message: 'محصول مورد نظر یافت نشد.' },
  PRODUCT_NOT_PURCHASED: {
    statusCode: 403,
    message: 'فقط خریداران تأییدشدهٔ این محصول می‌توانند برای آن دیدگاه ثبت کنند.',
  },
  REVIEW_ALREADY_EXISTS: {
    statusCode: 409,
    message: 'دیدگاه شما برای این محصول قبلاً ثبت شده است.',
  },
  VALIDATION_FAILED: { statusCode: 400, message: 'اطلاعات درخواست معتبر نیست.' },
} as const;

export type ReviewErrorCode = keyof typeof REVIEW_ERROR;

export class ReviewError extends Error {
  readonly statusCode: number;

  constructor(
    readonly code: ReviewErrorCode,
    readonly details: readonly string[] = [],
  ) {
    const definition = REVIEW_ERROR[code];
    super(definition.message);
    this.name = 'ReviewError';
    this.statusCode = definition.statusCode;
  }
}

// خطاهای دامنه دیدگاه را بدون افشای جزئیات داخلی به envelope پایدار HTTP تبدیل می‌کند.
export function toReviewHttpException(error: ReviewError): HttpException {
  return new HttpException(
    {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      details: error.details,
    },
    error.statusCode,
  );
}
