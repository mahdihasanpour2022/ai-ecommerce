var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
import { HttpException, Injectable } from '@nestjs/common';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { CUSTOMER_AUTHENTICATION_CONTEXT, } from './customer-authentication-context.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
let CustomerAccessGuard = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var CustomerAccessGuard = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CustomerAccessGuard = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        sessions;
        security;
        constructor(sessions, security) {
            this.sessions = sessions;
            this.security = security;
        }
        // Access را اعتبارسنجی و درخواست‌های تغییردهنده را به CSRF همان نشست مقید می‌کند.
        async canActivate(context) {
            const request = context.switchToHttp().getRequest();
            context.switchToHttp().getResponse().setHeader('Cache-Control', 'no-store');
            try {
                const authentication = await this.sessions.authenticateAccess(request);
                if (request.method !== 'GET' && request.method !== 'HEAD') {
                    this.security.assertCsrf(request, authentication.csrfTokenHash);
                }
                request[CUSTOMER_AUTHENTICATION_CONTEXT] = authentication;
                return true;
            }
            catch (error) {
                if (error instanceof CustomerAuthenticationError) {
                    throw new HttpException({
                        statusCode: error.statusCode,
                        code: error.code,
                        message: error.message,
                        details: [],
                    }, error.statusCode);
                }
                throw safeInternalHttpException();
            }
        }
    };
    return CustomerAccessGuard = _classThis;
})();
export { CustomerAccessGuard };
let OptionalCustomerAccessGuard = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var OptionalCustomerAccessGuard = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            OptionalCustomerAccessGuard = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        sessions;
        constructor(sessions) {
            this.sessions = sessions;
        }
        // درخواست عمومی را با Access معتبر شخصی‌سازی می‌کند و credential غایب یا نامعتبر را مهمان در نظر می‌گیرد.
        async canActivate(context) {
            const request = context.switchToHttp().getRequest();
            context
                .switchToHttp()
                .getResponse()
                .setHeader('Cache-Control', 'private, no-store');
            try {
                request[CUSTOMER_AUTHENTICATION_CONTEXT] =
                    await this.sessions.authenticateAccess(request);
            }
            catch (error) {
                if (error instanceof CustomerAuthenticationError)
                    return true;
                throw safeInternalHttpException();
            }
            return true;
        }
    };
    return OptionalCustomerAccessGuard = _classThis;
})();
export { OptionalCustomerAccessGuard };
