import { createParamDecorator } from '@nestjs/common';
export const AUTHENTICATION_CONTEXT = Symbol('AUTHENTICATION_CONTEXT');
export const CurrentAuthenticationContext = createParamDecorator((_data, context) => {
    const request = context.switchToHttp().getRequest();
    const authentication = request[AUTHENTICATION_CONTEXT];
    if (authentication === undefined)
        throw new Error('Authentication context is unavailable.');
    return authentication;
});
