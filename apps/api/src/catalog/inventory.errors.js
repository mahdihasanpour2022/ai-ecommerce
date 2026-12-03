import { HttpException } from '@nestjs/common';
const MESSAGES = {
    INVENTORY_VERSION_CONFLICT: 'نسخه موجودی تغییر کرده است؛ اطلاعات را دوباره دریافت کنید.',
    PRODUCT_LIFECYCLE_CONFLICT: 'عملیات با وضعیت فعلی محصول سازگار نیست.',
    PRODUCT_VARIANT_NOT_FOUND: 'تنوع محصول مورد نظر یافت نشد.',
    VALIDATION_FAILED: 'اطلاعات درخواست معتبر نیست.',
};
const STATUS = {
    INVENTORY_VERSION_CONFLICT: 409,
    PRODUCT_LIFECYCLE_CONFLICT: 409,
    PRODUCT_VARIANT_NOT_FOUND: 404,
    VALIDATION_FAILED: 400,
};
export class InventoryError extends Error {
    code;
    statusCode;
    constructor(code) {
        super(MESSAGES[code]);
        this.code = code;
        this.name = 'InventoryError';
        this.statusCode = STATUS[code];
    }
}
export function toInventoryHttpException(error) {
    return new HttpException({
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
        details: [],
    }, error.statusCode);
}
