import { HttpException } from '@nestjs/common';

const CHECKOUT_DRAFT_ERROR = {
  CHECKOUT_ADDRESS_NOT_FOUND: {
    statusCode: 404,
    message: 'آدرس ارسال انتخاب‌شده یافت نشد.',
  },
  CHECKOUT_CART_CHANGED: {
    statusCode: 409,
    message: 'سبد خرید پس از تأیید تغییر کرده است. لطفاً سبد را دوباره بررسی کنید.',
  },
  CHECKOUT_CART_EMPTY: {
    statusCode: 409,
    message: 'سبد خرید برای ادامه Checkout خالی است.',
  },
  CHECKOUT_CART_UNAVAILABLE: {
    statusCode: 409,
    message: 'قیمت، موجودی یا وضعیت یکی از کالاهای سبد تغییر کرده است.',
  },
  CHECKOUT_DELIVERY_DATE_INVALID: {
    statusCode: 409,
    message: 'تاریخ ارسال انتخاب‌شده دیگر قابل استفاده نیست.',
  },
  CHECKOUT_DELIVERY_SLOT_FULL: {
    statusCode: 409,
    message: 'ظرفیت بازه ارسال انتخاب‌شده تکمیل شده است.',
  },
  CHECKOUT_DRAFT_EXPIRED: {
    statusCode: 409,
    message: 'مهلت Checkout به پایان رسیده است. لطفاً اطلاعات را دوباره تأیید کنید.',
  },
  CHECKOUT_DRAFT_NOT_FOUND: {
    statusCode: 404,
    message: 'Checkout مورد نظر یافت نشد.',
  },
  CHECKOUT_DRAFT_UNAVAILABLE: {
    statusCode: 409,
    message: 'این Checkout دیگر قابل استفاده نیست.',
  },
  VALIDATION_FAILED: {
    statusCode: 400,
    message: 'اطلاعات درخواست معتبر نیست.',
  },
} as const;

export type CheckoutDraftErrorCode = keyof typeof CHECKOUT_DRAFT_ERROR;

export class CheckoutDraftError extends Error {
  readonly statusCode: number;

  constructor(
    readonly code: CheckoutDraftErrorCode,
    readonly details: readonly string[] = [],
  ) {
    const definition = CHECKOUT_DRAFT_ERROR[code];
    super(definition.message);
    this.name = 'CheckoutDraftError';
    this.statusCode = definition.statusCode;
  }
}

// خطاهای دامنه را بدون افشای مالکیت، موجودی دقیق یا جزئیات داخلی به قرارداد HTTP تبدیل می‌کند.
export function toCheckoutDraftHttpException(error: CheckoutDraftError): HttpException {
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
