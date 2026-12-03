import { HttpException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
const STATUS = {
    PRODUCT_COLOR_CONFLICT: 409,
    PRODUCT_COLOR_NOT_FOUND: 404,
    PRODUCT_SIZE_CONFLICT: 409,
    PRODUCT_SIZE_NOT_FOUND: 404,
    PRODUCT_SIZE_VALIDATION_FAILED: 400,
    PRODUCT_TAG_CONFLICT: 409,
    PRODUCT_TAG_NOT_FOUND: 404,
    PRODUCT_TAG_VALIDATION_FAILED: 400,
    VALIDATION_FAILED: 400,
};
const MESSAGE = {
    PRODUCT_COLOR_CONFLICT: 'نام فارسی یا انگلیسی رنگ قبلاً ثبت شده است.',
    PRODUCT_COLOR_NOT_FOUND: 'رنگ موردنظر یافت نشد.',
    PRODUCT_SIZE_CONFLICT: 'نام فارسی یا انگلیسی سایز قبلاً ثبت شده است.',
    PRODUCT_SIZE_NOT_FOUND: 'سایز موردنظر یافت نشد.',
    PRODUCT_SIZE_VALIDATION_FAILED: 'اطلاعات سایز معتبر نیست.',
    PRODUCT_TAG_CONFLICT: 'نام برچسب قبلاً ثبت شده است.',
    PRODUCT_TAG_NOT_FOUND: 'برچسب موردنظر یافت نشد.',
    PRODUCT_TAG_VALIDATION_FAILED: 'اطلاعات برچسب معتبر نیست.',
    VALIDATION_FAILED: 'اطلاعات رنگ معتبر نیست.',
};
export class ProductOptionError extends Error {
    code;
    constructor(code) {
        super(MESSAGE[code]);
        this.code = code;
        this.name = 'ProductOptionError';
    }
}
export function toProductOptionHttpException(error) {
    return new HttpException({ code: error.code, message: error.message }, STATUS[error.code]);
}
export function mapProductOptionPersistenceError(error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError))
        return undefined;
    if (error.code === 'P2002')
        return new ProductOptionError('PRODUCT_COLOR_CONFLICT');
    if (error.code === 'P2025')
        return new ProductOptionError('PRODUCT_COLOR_NOT_FOUND');
    return undefined;
}
export function mapProductSizeOptionPersistenceError(error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError))
        return undefined;
    if (error.code === 'P2002')
        return new ProductOptionError('PRODUCT_SIZE_CONFLICT');
    if (error.code === 'P2025')
        return new ProductOptionError('PRODUCT_SIZE_NOT_FOUND');
    return undefined;
}
export function mapProductTagOptionPersistenceError(error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError))
        return undefined;
    if (error.code === 'P2002')
        return new ProductOptionError('PRODUCT_TAG_CONFLICT');
    if (error.code === 'P2025')
        return new ProductOptionError('PRODUCT_TAG_NOT_FOUND');
    return undefined;
}
