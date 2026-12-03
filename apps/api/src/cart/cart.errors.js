import { HttpException } from '@nestjs/common';
const CART_ERROR = {
    CART_INSUFFICIENT_INVENTORY: {
        statusCode: 409,
        message: 'موجودی این تنوع محصول برای تعداد درخواستی کافی نیست.',
    },
    CART_ITEM_NOT_FOUND: {
        statusCode: 404,
        message: 'آیتم سبد خرید مورد نظر یافت نشد.',
    },
    CART_QUANTITY_INVALID: {
        statusCode: 400,
        message: 'تعداد آیتم سبد خرید باید یک عدد صحیح در محدوده مجاز باشد.',
    },
    CART_VARIANT_UNAVAILABLE: {
        statusCode: 409,
        message: 'این تنوع محصول در حال حاضر قابل افزودن به سبد خرید نیست.',
    },
    VALIDATION_FAILED: {
        statusCode: 400,
        message: 'اطلاعات درخواست معتبر نیست.',
    },
};
export class CartError extends Error {
    code;
    details;
    statusCode;
    constructor(code, details = []) {
        const definition = CART_ERROR[code];
        super(definition.message);
        this.code = code;
        this.details = details;
        this.name = 'CartError';
        this.statusCode = definition.statusCode;
    }
}
// خطاهای دامنهٔ سبد را بدون افشای وضعیت موجودی یا مالکیت به envelope عمومی HTTP تبدیل می‌کند.
export function toCartHttpException(error) {
    return new HttpException({
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
        details: [...error.details],
    }, error.statusCode);
}
