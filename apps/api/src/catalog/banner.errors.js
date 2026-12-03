import { HttpException } from '@nestjs/common';
const MESSAGES = {
    BANNER_IMAGE_REQUIRED: 'انتخاب تصویر بنر الزامی است.',
    BANNER_NOT_FOUND: 'بنر مورد نظر یافت نشد.',
    VALIDATION_FAILED: 'اطلاعات درخواست معتبر نیست.',
};
const STATUS = {
    BANNER_IMAGE_REQUIRED: 422,
    BANNER_NOT_FOUND: 404,
    VALIDATION_FAILED: 400,
};
export class BannerError extends Error {
    code;
    details;
    statusCode;
    constructor(code, details = []) {
        super(MESSAGES[code]);
        this.code = code;
        this.details = details;
        this.name = 'BannerError';
        this.statusCode = STATUS[code];
    }
}
// خطای دامنه بنر را به قرارداد یکنواخت HTTP تبدیل می‌کند.
export function toBannerHttpException(error) {
    return new HttpException({
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
        details: [...error.details],
    }, error.statusCode);
}
