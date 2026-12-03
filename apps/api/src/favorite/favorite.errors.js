import { HttpException } from '@nestjs/common';
const FAVORITE_ERROR = {
    PRODUCT_NOT_FOUND: { statusCode: 404, message: 'محصول مورد نظر یافت نشد.' },
    VALIDATION_FAILED: { statusCode: 400, message: 'اطلاعات درخواست معتبر نیست.' },
};
export class FavoriteError extends Error {
    code;
    details;
    statusCode;
    constructor(code, details = []) {
        const definition = FAVORITE_ERROR[code];
        super(definition.message);
        this.code = code;
        this.details = details;
        this.name = 'FavoriteError';
        this.statusCode = definition.statusCode;
    }
}
// خطاهای دامنه Favorite را بدون جزئیات داخلی به envelope پایدار HTTP تبدیل می‌کند.
export function toFavoriteHttpException(error) {
    return new HttpException({
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
        details: error.details,
    }, error.statusCode);
}
