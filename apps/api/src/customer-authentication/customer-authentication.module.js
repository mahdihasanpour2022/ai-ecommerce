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
import { Module } from '@nestjs/common';
import { AuthenticationModule } from '../authentication/authentication.module.js';
import { API_ENVIRONMENT } from '../config/tokens.js';
import { DatabaseModule } from '../database/database.module.js';
import { CustomerAuthenticationController } from './customer-authentication.controller.js';
import { CustomerAccessGuard, OptionalCustomerAccessGuard, } from './customer-access.guard.js';
import { CustomerRegistrationRepository } from './customer-registration.repository.js';
import { CustomerRegistrationService } from './customer-registration.service.js';
import { CustomerSessionCrypto } from './customer-session.crypto.js';
import { CustomerSessionRepository } from './customer-session.repository.js';
import { CustomerSessionSecurity } from './customer-session.security.js';
import { CustomerSessionService } from './customer-session.service.js';
import { GhasedakOtpSender } from './ghasedak-otp.sender.js';
import { OtpRequestCrypto } from './otp-request.crypto.js';
import { OtpRequestRepository } from './otp-request.repository.js';
import { OtpRequestSecurity } from './otp-request.security.js';
import { OtpRequestService } from './otp-request.service.js';
import { OtpVerificationRepository } from './otp-verification.repository.js';
import { OtpVerificationSecurity } from './otp-verification.security.js';
import { OtpVerificationService } from './otp-verification.service.js';
import { OTP_SENDER } from './otp-sender.js';
// Provider واقعی پشت توکن خنثی قرار می‌گیرد تا مصرف‌کننده به قاصدک وابسته نشود.
const otpSenderProvider = {
    provide: OTP_SENDER,
    inject: [API_ENVIRONMENT],
    useFactory: (environment) => new GhasedakOtpSender(environment.otpProvider),
};
let CustomerAuthenticationModule = (() => {
    let _classDecorators = [Module({
            imports: [AuthenticationModule, DatabaseModule],
            controllers: [CustomerAuthenticationController],
            providers: [
                otpSenderProvider,
                CustomerAccessGuard,
                OptionalCustomerAccessGuard,
                CustomerRegistrationRepository,
                CustomerRegistrationService,
                CustomerSessionCrypto,
                CustomerSessionRepository,
                CustomerSessionSecurity,
                CustomerSessionService,
                OtpRequestCrypto,
                OtpRequestRepository,
                OtpRequestSecurity,
                OtpRequestService,
                OtpVerificationRepository,
                OtpVerificationSecurity,
                OtpVerificationService,
            ],
            exports: [
                CustomerAccessGuard,
                CustomerSessionSecurity,
                CustomerSessionService,
                OptionalCustomerAccessGuard,
                OTP_SENDER,
            ],
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var CustomerAuthenticationModule = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CustomerAuthenticationModule = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
    };
    return CustomerAuthenticationModule = _classThis;
})();
export { CustomerAuthenticationModule };
