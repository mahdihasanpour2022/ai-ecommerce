import { HttpException } from '@nestjs/common';

const RATING_ERROR = {
  PRODUCT_NOT_FOUND: { statusCode: 404, message: 'محصول مورد نظر یافت نشد.' },
  PRODUCT_NOT_PURCHASED: {
    statusCode: 403,
    message: 'فقط خریداران تأییدشدهٔ این محصول می‌توانند به آن امتیاز دهند.',
  },
  VALIDATION_FAILED: { statusCode: 400, message: 'اطلاعات درخواست معتبر نیست.' },
} as const;

export type RatingErrorCode = keyof typeof RATING_ERROR;

export class RatingError extends Error {
  readonly statusCode: number;

  constructor(
    readonly code: RatingErrorCode,
    readonly details: readonly string[] = [],
  ) {
    const definition = RATING_ERROR[code];
    super(definition.message);
    this.name = 'RatingError';
    this.statusCode = definition.statusCode;
  }
}

// خطاهای دامنهٔ امتیاز را بدون افشای جزئیات داخلی به envelope پایدار HTTP تبدیل می‌کند.
export function toRatingHttpException(error: RatingError): HttpException {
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
