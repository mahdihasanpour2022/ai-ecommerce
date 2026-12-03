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
import { isValidAdminEmail, isValidAdminPassword, isValidAdminUsername, normalizeAdminEmail, normalizeAdminUsername, } from '../administration/admin-credential-policy.js';
import { AuthenticationError } from './authentication.errors.js';
import { INVALID_REQUEST_MESSAGE } from './authentication.constants.js';
import { CurrentAuthenticationResponseDto } from './protected-authentication.dto.js';
let LoginRequestDto = (() => {
    let _identifier_decorators;
    let _identifier_initializers = [];
    let _identifier_extraInitializers = [];
    let _password_decorators;
    let _password_initializers = [];
    let _password_extraInitializers = [];
    return class LoginRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _identifier_decorators = [ApiProperty({
                    description: 'Canonical Admin email address or username.',
                    example: 'admin_user',
                    maxLength: 254,
                })];
            _password_decorators = [ApiProperty({
                    description: 'Exactly six ASCII digits. Never logged or echoed.',
                    minLength: 6,
                    maxLength: 6,
                    pattern: '^[0-9]{6}$',
                })];
            __esDecorate(null, null, _identifier_decorators, { kind: "field", name: "identifier", static: false, private: false, access: { has: obj => "identifier" in obj, get: obj => obj.identifier, set: (obj, value) => { obj.identifier = value; } }, metadata: _metadata }, _identifier_initializers, _identifier_extraInitializers);
            __esDecorate(null, null, _password_decorators, { kind: "field", name: "password", static: false, private: false, access: { has: obj => "password" in obj, get: obj => obj.password, set: (obj, value) => { obj.password = value; } }, metadata: _metadata }, _password_initializers, _password_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        identifier = __runInitializers(this, _identifier_initializers, void 0);
        password = (__runInitializers(this, _identifier_extraInitializers), __runInitializers(this, _password_initializers, void 0));
        constructor() {
            __runInitializers(this, _password_extraInitializers);
        }
    };
})();
export { LoginRequestDto };
let LoginResponseDto = (() => {
    let _classSuper = CurrentAuthenticationResponseDto;
    let _csrfToken_decorators;
    let _csrfToken_initializers = [];
    let _csrfToken_extraInitializers = [];
    return class LoginResponseDto extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _csrfToken_decorators = [ApiProperty({
                    description: 'Session-bound 256-bit CSRF token also issued as a readable cookie.',
                })];
            __esDecorate(null, null, _csrfToken_decorators, { kind: "field", name: "csrfToken", static: false, private: false, access: { has: obj => "csrfToken" in obj, get: obj => obj.csrfToken, set: (obj, value) => { obj.csrfToken = value; } }, metadata: _metadata }, _csrfToken_initializers, _csrfToken_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        csrfToken = __runInitializers(this, _csrfToken_initializers, void 0);
        constructor() {
            super(...arguments);
            __runInitializers(this, _csrfToken_extraInitializers);
        }
    };
})();
export { LoginResponseDto };
let ApiErrorDto = (() => {
    let _statusCode_decorators;
    let _statusCode_initializers = [];
    let _statusCode_extraInitializers = [];
    let _hasError_decorators;
    let _hasError_initializers = [];
    let _hasError_extraInitializers = [];
    let _code_decorators;
    let _code_initializers = [];
    let _code_extraInitializers = [];
    let _message_decorators;
    let _message_initializers = [];
    let _message_extraInitializers = [];
    let _count_decorators;
    let _count_initializers = [];
    let _count_extraInitializers = [];
    let _result_decorators;
    let _result_initializers = [];
    let _result_extraInitializers = [];
    let _singleResult_decorators;
    let _singleResult_initializers = [];
    let _singleResult_extraInitializers = [];
    let _details_decorators;
    let _details_initializers = [];
    let _details_extraInitializers = [];
    return class ApiErrorDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _statusCode_decorators = [ApiProperty({ example: 401 })];
            _hasError_decorators = [ApiProperty({ example: true })];
            _code_decorators = [ApiProperty({ example: 'INVALID_CREDENTIALS' })];
            _message_decorators = [ApiProperty({ example: 'اطلاعات ورود نادرست است.' })];
            _count_decorators = [ApiProperty({ example: 0 })];
            _result_decorators = [ApiProperty({ type: 'null', example: null })];
            _singleResult_decorators = [ApiProperty({ type: 'null', example: null })];
            _details_decorators = [ApiProperty({ nullable: true, example: null })];
            __esDecorate(null, null, _statusCode_decorators, { kind: "field", name: "statusCode", static: false, private: false, access: { has: obj => "statusCode" in obj, get: obj => obj.statusCode, set: (obj, value) => { obj.statusCode = value; } }, metadata: _metadata }, _statusCode_initializers, _statusCode_extraInitializers);
            __esDecorate(null, null, _hasError_decorators, { kind: "field", name: "hasError", static: false, private: false, access: { has: obj => "hasError" in obj, get: obj => obj.hasError, set: (obj, value) => { obj.hasError = value; } }, metadata: _metadata }, _hasError_initializers, _hasError_extraInitializers);
            __esDecorate(null, null, _code_decorators, { kind: "field", name: "code", static: false, private: false, access: { has: obj => "code" in obj, get: obj => obj.code, set: (obj, value) => { obj.code = value; } }, metadata: _metadata }, _code_initializers, _code_extraInitializers);
            __esDecorate(null, null, _message_decorators, { kind: "field", name: "message", static: false, private: false, access: { has: obj => "message" in obj, get: obj => obj.message, set: (obj, value) => { obj.message = value; } }, metadata: _metadata }, _message_initializers, _message_extraInitializers);
            __esDecorate(null, null, _count_decorators, { kind: "field", name: "count", static: false, private: false, access: { has: obj => "count" in obj, get: obj => obj.count, set: (obj, value) => { obj.count = value; } }, metadata: _metadata }, _count_initializers, _count_extraInitializers);
            __esDecorate(null, null, _result_decorators, { kind: "field", name: "result", static: false, private: false, access: { has: obj => "result" in obj, get: obj => obj.result, set: (obj, value) => { obj.result = value; } }, metadata: _metadata }, _result_initializers, _result_extraInitializers);
            __esDecorate(null, null, _singleResult_decorators, { kind: "field", name: "singleResult", static: false, private: false, access: { has: obj => "singleResult" in obj, get: obj => obj.singleResult, set: (obj, value) => { obj.singleResult = value; } }, metadata: _metadata }, _singleResult_initializers, _singleResult_extraInitializers);
            __esDecorate(null, null, _details_decorators, { kind: "field", name: "details", static: false, private: false, access: { has: obj => "details" in obj, get: obj => obj.details, set: (obj, value) => { obj.details = value; } }, metadata: _metadata }, _details_initializers, _details_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        statusCode = __runInitializers(this, _statusCode_initializers, void 0);
        hasError = (__runInitializers(this, _statusCode_extraInitializers), __runInitializers(this, _hasError_initializers, void 0));
        code = (__runInitializers(this, _hasError_extraInitializers), __runInitializers(this, _code_initializers, void 0));
        message = (__runInitializers(this, _code_extraInitializers), __runInitializers(this, _message_initializers, void 0));
        count = (__runInitializers(this, _message_extraInitializers), __runInitializers(this, _count_initializers, void 0));
        result = (__runInitializers(this, _count_extraInitializers), __runInitializers(this, _result_initializers, void 0));
        singleResult = (__runInitializers(this, _result_extraInitializers), __runInitializers(this, _singleResult_initializers, void 0));
        details = (__runInitializers(this, _singleResult_extraInitializers), __runInitializers(this, _details_initializers, void 0));
        constructor() {
            __runInitializers(this, _details_extraInitializers);
        }
    };
})();
export { ApiErrorDto };
export function parseLoginRequest(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object') {
        throw new AuthenticationError(400, 'INVALID_REQUEST', INVALID_REQUEST_MESSAGE);
    }
    const record = body;
    if (Object.keys(record).length !== 2 ||
        typeof record.identifier !== 'string' ||
        typeof record.password !== 'string') {
        throw new AuthenticationError(400, 'INVALID_REQUEST', INVALID_REQUEST_MESSAGE);
    }
    const identifierKind = record.identifier.includes('@') ? 'email' : 'username';
    const identifier = identifierKind === 'email'
        ? normalizeAdminEmail(record.identifier)
        : normalizeAdminUsername(record.identifier);
    const validIdentifier = identifierKind === 'email' ? isValidAdminEmail(identifier) : isValidAdminUsername(identifier);
    if (!validIdentifier || !isValidAdminPassword(record.password)) {
        throw new AuthenticationError(400, 'INVALID_REQUEST', INVALID_REQUEST_MESSAGE);
    }
    return { identifier, identifierKind, password: record.password };
}
