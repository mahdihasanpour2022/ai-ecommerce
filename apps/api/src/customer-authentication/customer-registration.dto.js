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
import { ApiProperty } from '@nestjs/swagger';
import { CUSTOMER_NAME_INVALID_MESSAGE } from './customer-authentication.constants.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
import { CustomerSnapshotDto } from './otp-verification.dto.js';
const CUSTOMER_NAME_MIN_LENGTH = 2;
const CUSTOMER_NAME_MAX_LENGTH = 50;
const CUSTOMER_NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '\u200C’-][\p{L}\p{M}]+)*$/u;
let CustomerRegistrationRequestDto = (() => {
    let _firstName_decorators;
    let _firstName_initializers = [];
    let _firstName_extraInitializers = [];
    let _lastName_decorators;
    let _lastName_initializers = [];
    let _lastName_extraInitializers = [];
    return class CustomerRegistrationRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _firstName_decorators = [ApiProperty({ example: 'علی', minLength: 2, maxLength: 50 })];
            _lastName_decorators = [ApiProperty({ example: 'احمدی', minLength: 2, maxLength: 50 })];
            __esDecorate(null, null, _firstName_decorators, { kind: "field", name: "firstName", static: false, private: false, access: { has: obj => "firstName" in obj, get: obj => obj.firstName, set: (obj, value) => { obj.firstName = value; } }, metadata: _metadata }, _firstName_initializers, _firstName_extraInitializers);
            __esDecorate(null, null, _lastName_decorators, { kind: "field", name: "lastName", static: false, private: false, access: { has: obj => "lastName" in obj, get: obj => obj.lastName, set: (obj, value) => { obj.lastName = value; } }, metadata: _metadata }, _lastName_initializers, _lastName_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        firstName = __runInitializers(this, _firstName_initializers, void 0);
        lastName = (__runInitializers(this, _firstName_extraInitializers), __runInitializers(this, _lastName_initializers, void 0));
        constructor() {
            __runInitializers(this, _lastName_extraInitializers);
        }
    };
})();
export { CustomerRegistrationRequestDto };
let CustomerRegistrationResponseDto = (() => {
    let _nextStep_decorators;
    let _nextStep_initializers = [];
    let _nextStep_extraInitializers = [];
    let _redirectTo_decorators;
    let _redirectTo_initializers = [];
    let _redirectTo_extraInitializers = [];
    let _customer_decorators;
    let _customer_initializers = [];
    let _customer_extraInitializers = [];
    return class CustomerRegistrationResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _nextStep_decorators = [ApiProperty({ enum: ['AUTHENTICATED'] })];
            _redirectTo_decorators = [ApiProperty({ example: '/' })];
            _customer_decorators = [ApiProperty({ type: CustomerSnapshotDto })];
            __esDecorate(null, null, _nextStep_decorators, { kind: "field", name: "nextStep", static: false, private: false, access: { has: obj => "nextStep" in obj, get: obj => obj.nextStep, set: (obj, value) => { obj.nextStep = value; } }, metadata: _metadata }, _nextStep_initializers, _nextStep_extraInitializers);
            __esDecorate(null, null, _redirectTo_decorators, { kind: "field", name: "redirectTo", static: false, private: false, access: { has: obj => "redirectTo" in obj, get: obj => obj.redirectTo, set: (obj, value) => { obj.redirectTo = value; } }, metadata: _metadata }, _redirectTo_initializers, _redirectTo_extraInitializers);
            __esDecorate(null, null, _customer_decorators, { kind: "field", name: "customer", static: false, private: false, access: { has: obj => "customer" in obj, get: obj => obj.customer, set: (obj, value) => { obj.customer = value; } }, metadata: _metadata }, _customer_initializers, _customer_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        nextStep = __runInitializers(this, _nextStep_initializers, void 0);
        redirectTo = (__runInitializers(this, _nextStep_extraInitializers), __runInitializers(this, _redirectTo_initializers, void 0));
        customer = (__runInitializers(this, _redirectTo_extraInitializers), __runInitializers(this, _customer_initializers, void 0));
        constructor() {
            __runInitializers(this, _customer_extraInitializers);
        }
    };
})();
export { CustomerRegistrationResponseDto };
// نام‌ها را با حفظ نویسه‌های معتبر فارسی و فاصله‌های معنایی به مقدار قابل ذخیره‌سازی تبدیل می‌کند.
export function parseCustomerRegistration(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object') {
        throw invalidName();
    }
    const record = body;
    if (Object.keys(record).length !== 2 ||
        typeof record.firstName !== 'string' ||
        typeof record.lastName !== 'string') {
        throw invalidName();
    }
    const firstName = normalizeName(record.firstName);
    const lastName = normalizeName(record.lastName);
    if (!isValidName(firstName) || !isValidName(lastName))
        throw invalidName();
    return { firstName, lastName };
}
// فاصله‌های ورودی را بدون دست‌کاری حروف، نشانه‌ها و نیم‌فاصله یکدست می‌کند.
function normalizeName(value) {
    return value.normalize('NFC').trim().replace(/\s+/gu, ' ');
}
// طول را بر پایه code point و محتوا را فقط بر پایه نویسه‌های معتبر نام می‌سنجد.
function isValidName(value) {
    const length = Array.from(value).length;
    return (length >= CUSTOMER_NAME_MIN_LENGTH &&
        length <= CUSTOMER_NAME_MAX_LENGTH &&
        CUSTOMER_NAME_PATTERN.test(value));
}
function invalidName() {
    return new CustomerAuthenticationError(422, 'CUSTOMER_NAME_INVALID', CUSTOMER_NAME_INVALID_MESSAGE);
}
