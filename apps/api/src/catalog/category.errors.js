import { HttpException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
const MESSAGES = {
    CATEGORY_LIMIT_REACHED: 'حداکثر تعداد دسته‌بندی‌ها ثبت شده است.',
    CATEGORY_MOVE_INVALID: 'انتقال دسته‌بندی با ساختار مجاز سازگار نیست.',
    CATEGORY_NAME_CONFLICT: 'دسته‌بندی هم‌نامی در این سطح وجود دارد.',
    CATEGORY_IMAGE_NOT_FOUND: 'تصویر دسته‌بندی مورد نظر یافت نشد.',
    CATEGORY_IMAGE_REQUIRED: 'انتخاب تصویر دسته‌بندی الزامی است.',
    CATEGORY_NOT_EMPTY: 'دسته‌بندی دارای زیرمجموعه یا محصول است.',
    CATEGORY_NOT_FOUND: 'دسته‌بندی مورد نظر یافت نشد.',
    VALIDATION_FAILED: 'اطلاعات درخواست معتبر نیست.',
};
const STATUS = {
    CATEGORY_LIMIT_REACHED: 409,
    CATEGORY_MOVE_INVALID: 409,
    CATEGORY_NAME_CONFLICT: 409,
    CATEGORY_IMAGE_NOT_FOUND: 404,
    CATEGORY_IMAGE_REQUIRED: 422,
    CATEGORY_NOT_EMPTY: 409,
    CATEGORY_NOT_FOUND: 404,
    VALIDATION_FAILED: 400,
};
export class CategoryError extends Error {
    code;
    details;
    statusCode;
    constructor(code, details = []) {
        super(MESSAGES[code]);
        this.code = code;
        this.details = details;
        this.name = 'CategoryError';
        this.statusCode = STATUS[code];
    }
}
export function toCategoryHttpException(error) {
    return new HttpException({
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
        details: [...error.details],
    }, error.statusCode);
}
export function mapCategoryPersistenceError(error, operation) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError))
        return undefined;
    if (error.code === 'P2002')
        return new CategoryError('CATEGORY_NAME_CONFLICT');
    if (error.code === 'P2025')
        return new CategoryError('CATEGORY_NOT_FOUND');
    if (error.code === 'P2003') {
        return new CategoryError(operation === 'delete' ? 'CATEGORY_NOT_EMPTY' : 'CATEGORY_NOT_FOUND');
    }
    if (error.code !== 'P2004')
        return undefined;
    const databaseError = error.meta?.database_error;
    const constraint = typeof databaseError === 'object' && databaseError !== null && 'constraint' in databaseError
        ? databaseError.constraint
        : undefined;
    if (constraint === 'categories_limit_check') {
        return new CategoryError('CATEGORY_LIMIT_REACHED');
    }
    if (constraint === 'categories_tree_check') {
        return new CategoryError('CATEGORY_MOVE_INVALID');
    }
    return undefined;
}
