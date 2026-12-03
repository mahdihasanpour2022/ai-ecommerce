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
import { CustomerSnapshotDto } from './otp-verification.dto.js';
let CustomerSessionBootstrapResponseDto = (() => {
    let _customer_decorators;
    let _customer_initializers = [];
    let _customer_extraInitializers = [];
    let _csrfToken_decorators;
    let _csrfToken_initializers = [];
    let _csrfToken_extraInitializers = [];
    return class CustomerSessionBootstrapResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _customer_decorators = [ApiProperty({ type: CustomerSnapshotDto })];
            _csrfToken_decorators = [ApiProperty({ description: 'Stable session-bound CSRF token also issued as a readable cookie.' })];
            __esDecorate(null, null, _customer_decorators, { kind: "field", name: "customer", static: false, private: false, access: { has: obj => "customer" in obj, get: obj => obj.customer, set: (obj, value) => { obj.customer = value; } }, metadata: _metadata }, _customer_initializers, _customer_extraInitializers);
            __esDecorate(null, null, _csrfToken_decorators, { kind: "field", name: "csrfToken", static: false, private: false, access: { has: obj => "csrfToken" in obj, get: obj => obj.csrfToken, set: (obj, value) => { obj.csrfToken = value; } }, metadata: _metadata }, _csrfToken_initializers, _csrfToken_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        customer = __runInitializers(this, _customer_initializers, void 0);
        csrfToken = (__runInitializers(this, _customer_extraInitializers), __runInitializers(this, _csrfToken_initializers, void 0));
        constructor() {
            __runInitializers(this, _csrfToken_extraInitializers);
        }
    };
})();
export { CustomerSessionBootstrapResponseDto };
let CustomerMobileRequiredFlowDto = (() => {
    let _stage_decorators;
    let _stage_initializers = [];
    let _stage_extraInitializers = [];
    return class CustomerMobileRequiredFlowDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _stage_decorators = [ApiProperty({ enum: ['MOBILE_REQUIRED'] })];
            __esDecorate(null, null, _stage_decorators, { kind: "field", name: "stage", static: false, private: false, access: { has: obj => "stage" in obj, get: obj => obj.stage, set: (obj, value) => { obj.stage = value; } }, metadata: _metadata }, _stage_initializers, _stage_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        stage = __runInitializers(this, _stage_initializers, void 0);
        constructor() {
            __runInitializers(this, _stage_extraInitializers);
        }
    };
})();
export { CustomerMobileRequiredFlowDto };
let CustomerOtpPendingFlowDto = (() => {
    let _stage_decorators;
    let _stage_initializers = [];
    let _stage_extraInitializers = [];
    let _maskedMobile_decorators;
    let _maskedMobile_initializers = [];
    let _maskedMobile_extraInitializers = [];
    let _expiresAt_decorators;
    let _expiresAt_initializers = [];
    let _expiresAt_extraInitializers = [];
    let _resendAvailableAt_decorators;
    let _resendAvailableAt_initializers = [];
    let _resendAvailableAt_extraInitializers = [];
    return class CustomerOtpPendingFlowDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _stage_decorators = [ApiProperty({ enum: ['OTP_PENDING'] })];
            _maskedMobile_decorators = [ApiProperty({ example: '09*****1700' })];
            _expiresAt_decorators = [ApiProperty({ format: 'date-time' })];
            _resendAvailableAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _stage_decorators, { kind: "field", name: "stage", static: false, private: false, access: { has: obj => "stage" in obj, get: obj => obj.stage, set: (obj, value) => { obj.stage = value; } }, metadata: _metadata }, _stage_initializers, _stage_extraInitializers);
            __esDecorate(null, null, _maskedMobile_decorators, { kind: "field", name: "maskedMobile", static: false, private: false, access: { has: obj => "maskedMobile" in obj, get: obj => obj.maskedMobile, set: (obj, value) => { obj.maskedMobile = value; } }, metadata: _metadata }, _maskedMobile_initializers, _maskedMobile_extraInitializers);
            __esDecorate(null, null, _expiresAt_decorators, { kind: "field", name: "expiresAt", static: false, private: false, access: { has: obj => "expiresAt" in obj, get: obj => obj.expiresAt, set: (obj, value) => { obj.expiresAt = value; } }, metadata: _metadata }, _expiresAt_initializers, _expiresAt_extraInitializers);
            __esDecorate(null, null, _resendAvailableAt_decorators, { kind: "field", name: "resendAvailableAt", static: false, private: false, access: { has: obj => "resendAvailableAt" in obj, get: obj => obj.resendAvailableAt, set: (obj, value) => { obj.resendAvailableAt = value; } }, metadata: _metadata }, _resendAvailableAt_initializers, _resendAvailableAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        stage = __runInitializers(this, _stage_initializers, void 0);
        maskedMobile = (__runInitializers(this, _stage_extraInitializers), __runInitializers(this, _maskedMobile_initializers, void 0));
        expiresAt = (__runInitializers(this, _maskedMobile_extraInitializers), __runInitializers(this, _expiresAt_initializers, void 0));
        resendAvailableAt = (__runInitializers(this, _expiresAt_extraInitializers), __runInitializers(this, _resendAvailableAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _resendAvailableAt_extraInitializers);
        }
    };
})();
export { CustomerOtpPendingFlowDto };
let CustomerRegistrationRequiredFlowDto = (() => {
    let _stage_decorators;
    let _stage_initializers = [];
    let _stage_extraInitializers = [];
    let _expiresAt_decorators;
    let _expiresAt_initializers = [];
    let _expiresAt_extraInitializers = [];
    return class CustomerRegistrationRequiredFlowDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _stage_decorators = [ApiProperty({ enum: ['REGISTRATION_REQUIRED'] })];
            _expiresAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _stage_decorators, { kind: "field", name: "stage", static: false, private: false, access: { has: obj => "stage" in obj, get: obj => obj.stage, set: (obj, value) => { obj.stage = value; } }, metadata: _metadata }, _stage_initializers, _stage_extraInitializers);
            __esDecorate(null, null, _expiresAt_decorators, { kind: "field", name: "expiresAt", static: false, private: false, access: { has: obj => "expiresAt" in obj, get: obj => obj.expiresAt, set: (obj, value) => { obj.expiresAt = value; } }, metadata: _metadata }, _expiresAt_initializers, _expiresAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        stage = __runInitializers(this, _stage_initializers, void 0);
        expiresAt = (__runInitializers(this, _stage_extraInitializers), __runInitializers(this, _expiresAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _expiresAt_extraInitializers);
        }
    };
})();
export { CustomerRegistrationRequiredFlowDto };
let CustomerAuthenticatedFlowDto = (() => {
    let _stage_decorators;
    let _stage_initializers = [];
    let _stage_extraInitializers = [];
    return class CustomerAuthenticatedFlowDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _stage_decorators = [ApiProperty({ enum: ['AUTHENTICATED'] })];
            __esDecorate(null, null, _stage_decorators, { kind: "field", name: "stage", static: false, private: false, access: { has: obj => "stage" in obj, get: obj => obj.stage, set: (obj, value) => { obj.stage = value; } }, metadata: _metadata }, _stage_initializers, _stage_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        stage = __runInitializers(this, _stage_initializers, void 0);
        constructor() {
            __runInitializers(this, _stage_extraInitializers);
        }
    };
})();
export { CustomerAuthenticatedFlowDto };
