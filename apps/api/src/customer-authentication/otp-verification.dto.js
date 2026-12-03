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
let OtpVerificationRequestDto = (() => {
    let _code_decorators;
    let _code_initializers = [];
    let _code_extraInitializers = [];
    return class OtpVerificationRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _code_decorators = [ApiProperty({
                    description: 'Exactly six digits; Persian and Arabic digits are normalized server-side.',
                    example: '123456',
                    minLength: 6,
                    maxLength: 6,
                    pattern: '^[0-9]{6}$',
                })];
            __esDecorate(null, null, _code_decorators, { kind: "field", name: "code", static: false, private: false, access: { has: obj => "code" in obj, get: obj => obj.code, set: (obj, value) => { obj.code = value; } }, metadata: _metadata }, _code_initializers, _code_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        code = __runInitializers(this, _code_initializers, void 0);
        constructor() {
            __runInitializers(this, _code_extraInitializers);
        }
    };
})();
export { OtpVerificationRequestDto };
let CustomerSnapshotDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _mobile_decorators;
    let _mobile_initializers = [];
    let _mobile_extraInitializers = [];
    let _firstName_decorators;
    let _firstName_initializers = [];
    let _firstName_extraInitializers = [];
    let _lastName_decorators;
    let _lastName_initializers = [];
    let _lastName_extraInitializers = [];
    return class CustomerSnapshotDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _mobile_decorators = [ApiProperty({ example: '+989217101700' })];
            _firstName_decorators = [ApiProperty({ example: 'علی' })];
            _lastName_decorators = [ApiProperty({ example: 'احمدی' })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _mobile_decorators, { kind: "field", name: "mobile", static: false, private: false, access: { has: obj => "mobile" in obj, get: obj => obj.mobile, set: (obj, value) => { obj.mobile = value; } }, metadata: _metadata }, _mobile_initializers, _mobile_extraInitializers);
            __esDecorate(null, null, _firstName_decorators, { kind: "field", name: "firstName", static: false, private: false, access: { has: obj => "firstName" in obj, get: obj => obj.firstName, set: (obj, value) => { obj.firstName = value; } }, metadata: _metadata }, _firstName_initializers, _firstName_extraInitializers);
            __esDecorate(null, null, _lastName_decorators, { kind: "field", name: "lastName", static: false, private: false, access: { has: obj => "lastName" in obj, get: obj => obj.lastName, set: (obj, value) => { obj.lastName = value; } }, metadata: _metadata }, _lastName_initializers, _lastName_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        mobile = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _mobile_initializers, void 0));
        firstName = (__runInitializers(this, _mobile_extraInitializers), __runInitializers(this, _firstName_initializers, void 0));
        lastName = (__runInitializers(this, _firstName_extraInitializers), __runInitializers(this, _lastName_initializers, void 0));
        constructor() {
            __runInitializers(this, _lastName_extraInitializers);
        }
    };
})();
export { CustomerSnapshotDto };
let OtpAuthenticatedResponseDto = (() => {
    let _nextStep_decorators;
    let _nextStep_initializers = [];
    let _nextStep_extraInitializers = [];
    let _customer_decorators;
    let _customer_initializers = [];
    let _customer_extraInitializers = [];
    return class OtpAuthenticatedResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _nextStep_decorators = [ApiProperty({ enum: ['AUTHENTICATED'] })];
            _customer_decorators = [ApiProperty({ type: CustomerSnapshotDto })];
            __esDecorate(null, null, _nextStep_decorators, { kind: "field", name: "nextStep", static: false, private: false, access: { has: obj => "nextStep" in obj, get: obj => obj.nextStep, set: (obj, value) => { obj.nextStep = value; } }, metadata: _metadata }, _nextStep_initializers, _nextStep_extraInitializers);
            __esDecorate(null, null, _customer_decorators, { kind: "field", name: "customer", static: false, private: false, access: { has: obj => "customer" in obj, get: obj => obj.customer, set: (obj, value) => { obj.customer = value; } }, metadata: _metadata }, _customer_initializers, _customer_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        nextStep = __runInitializers(this, _nextStep_initializers, void 0);
        customer = (__runInitializers(this, _nextStep_extraInitializers), __runInitializers(this, _customer_initializers, void 0));
        constructor() {
            __runInitializers(this, _customer_extraInitializers);
        }
    };
})();
export { OtpAuthenticatedResponseDto };
let OtpRegistrationRequiredResponseDto = (() => {
    let _nextStep_decorators;
    let _nextStep_initializers = [];
    let _nextStep_extraInitializers = [];
    return class OtpRegistrationRequiredResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _nextStep_decorators = [ApiProperty({ enum: ['REGISTRATION_REQUIRED'] })];
            __esDecorate(null, null, _nextStep_decorators, { kind: "field", name: "nextStep", static: false, private: false, access: { has: obj => "nextStep" in obj, get: obj => obj.nextStep, set: (obj, value) => { obj.nextStep = value; } }, metadata: _metadata }, _nextStep_initializers, _nextStep_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        nextStep = __runInitializers(this, _nextStep_initializers, void 0);
        constructor() {
            __runInitializers(this, _nextStep_extraInitializers);
        }
    };
})();
export { OtpRegistrationRequiredResponseDto };
// قالب درخواست را بدون خروج زودهنگام به ورودی ثابت برای مقایسه امن تبدیل می‌کند.
export function parseOtpVerification(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object') {
        return { code: '000000', validFormat: false };
    }
    const record = body;
    if (Object.keys(record).length !== 1 || typeof record.code !== 'string') {
        return { code: '000000', validFormat: false };
    }
    const normalized = record.code
        .replace(/[۰-۹]/gu, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
        .replace(/[٠-٩]/gu, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    return /^\d{6}$/u.test(normalized)
        ? { code: normalized, validFormat: true }
        : { code: '000000', validFormat: false };
}
