import { createParamDecorator } from '@nestjs/common';
export const CUSTOMER_AUTHENTICATION_CONTEXT = Symbol('CUSTOMER_AUTHENTICATION_CONTEXT');
// هویت تأییدشده مشتری را فقط از context ساخته‌شده توسط guard در اختیار endpoint می‌گذارد.
export const CurrentCustomerContext = createParamDecorator((_data, context) => {
    const request = context.switchToHttp().getRequest();
    const authentication = request[CUSTOMER_AUTHENTICATION_CONTEXT];
    if (authentication === undefined) {
        throw new Error('Customer authentication context is unavailable.');
    }
    return authentication;
});
// context اختیاری فقط هویت تأییدشده را برمی‌گرداند و برای مهمان مقدار null می‌دهد.
export const OptionalCurrentCustomerContext = createParamDecorator((_data, context) => {
    const request = context.switchToHttp().getRequest();
    return request[CUSTOMER_AUTHENTICATION_CONTEXT] ?? null;
});
