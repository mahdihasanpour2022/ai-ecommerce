import { HttpException } from '@nestjs/common';
const VALIDATION_MESSAGE = 'اطلاعات درخواست معتبر نیست.';
export class PriceDisplaySettingError extends Error {
    code;
    statusCode = 400;
    constructor(code) {
        super(VALIDATION_MESSAGE);
        this.code = code;
        this.name = 'PriceDisplaySettingError';
    }
}
export function toPriceDisplaySettingHttpException(error) {
    return new HttpException({
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
        details: [],
    }, error.statusCode);
}
