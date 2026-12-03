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
let CsrfResponseDto = (() => {
    let _csrfToken_decorators;
    let _csrfToken_initializers = [];
    let _csrfToken_extraInitializers = [];
    return class CsrfResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _csrfToken_decorators = [ApiProperty({ description: 'Stable session-bound CSRF token also issued as a readable cookie.' })];
            __esDecorate(null, null, _csrfToken_decorators, { kind: "field", name: "csrfToken", static: false, private: false, access: { has: obj => "csrfToken" in obj, get: obj => obj.csrfToken, set: (obj, value) => { obj.csrfToken = value; } }, metadata: _metadata }, _csrfToken_initializers, _csrfToken_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        csrfToken = __runInitializers(this, _csrfToken_initializers, void 0);
        constructor() {
            __runInitializers(this, _csrfToken_extraInitializers);
        }
    };
})();
export { CsrfResponseDto };
let CurrentAdminDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _email_decorators;
    let _email_initializers = [];
    let _email_extraInitializers = [];
    let _displayName_decorators;
    let _displayName_initializers = [];
    let _displayName_extraInitializers = [];
    return class CurrentAdminDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _email_decorators = [ApiProperty({ format: 'email' })];
            _displayName_decorators = [ApiProperty()];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _email_decorators, { kind: "field", name: "email", static: false, private: false, access: { has: obj => "email" in obj, get: obj => obj.email, set: (obj, value) => { obj.email = value; } }, metadata: _metadata }, _email_initializers, _email_extraInitializers);
            __esDecorate(null, null, _displayName_decorators, { kind: "field", name: "displayName", static: false, private: false, access: { has: obj => "displayName" in obj, get: obj => obj.displayName, set: (obj, value) => { obj.displayName = value; } }, metadata: _metadata }, _displayName_initializers, _displayName_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        email = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _email_initializers, void 0));
        displayName = (__runInitializers(this, _email_extraInitializers), __runInitializers(this, _displayName_initializers, void 0));
        constructor() {
            __runInitializers(this, _displayName_extraInitializers);
        }
    };
})();
export { CurrentAdminDto };
let CurrentAuthorizationDto = (() => {
    let _roles_decorators;
    let _roles_initializers = [];
    let _roles_extraInitializers = [];
    let _permissions_decorators;
    let _permissions_initializers = [];
    let _permissions_extraInitializers = [];
    return class CurrentAuthorizationDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _roles_decorators = [ApiProperty({ type: [String], example: ['SUPER_ADMIN'] })];
            _permissions_decorators = [ApiProperty({ type: [String], example: ['admin.access'] })];
            __esDecorate(null, null, _roles_decorators, { kind: "field", name: "roles", static: false, private: false, access: { has: obj => "roles" in obj, get: obj => obj.roles, set: (obj, value) => { obj.roles = value; } }, metadata: _metadata }, _roles_initializers, _roles_extraInitializers);
            __esDecorate(null, null, _permissions_decorators, { kind: "field", name: "permissions", static: false, private: false, access: { has: obj => "permissions" in obj, get: obj => obj.permissions, set: (obj, value) => { obj.permissions = value; } }, metadata: _metadata }, _permissions_initializers, _permissions_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        roles = __runInitializers(this, _roles_initializers, void 0);
        permissions = (__runInitializers(this, _roles_extraInitializers), __runInitializers(this, _permissions_initializers, void 0));
        constructor() {
            __runInitializers(this, _permissions_extraInitializers);
        }
    };
})();
export { CurrentAuthorizationDto };
let CurrentAuthenticationResponseDto = (() => {
    let _admin_decorators;
    let _admin_initializers = [];
    let _admin_extraInitializers = [];
    let _authorization_decorators;
    let _authorization_initializers = [];
    let _authorization_extraInitializers = [];
    return class CurrentAuthenticationResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _admin_decorators = [ApiProperty({ type: CurrentAdminDto })];
            _authorization_decorators = [ApiProperty({ type: CurrentAuthorizationDto })];
            __esDecorate(null, null, _admin_decorators, { kind: "field", name: "admin", static: false, private: false, access: { has: obj => "admin" in obj, get: obj => obj.admin, set: (obj, value) => { obj.admin = value; } }, metadata: _metadata }, _admin_initializers, _admin_extraInitializers);
            __esDecorate(null, null, _authorization_decorators, { kind: "field", name: "authorization", static: false, private: false, access: { has: obj => "authorization" in obj, get: obj => obj.authorization, set: (obj, value) => { obj.authorization = value; } }, metadata: _metadata }, _authorization_initializers, _authorization_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        admin = __runInitializers(this, _admin_initializers, void 0);
        authorization = (__runInitializers(this, _admin_extraInitializers), __runInitializers(this, _authorization_initializers, void 0));
        constructor() {
            __runInitializers(this, _authorization_extraInitializers);
        }
    };
})();
export { CurrentAuthenticationResponseDto };
let AuthenticationBootstrapResponseDto = (() => {
    let _classSuper = CurrentAuthenticationResponseDto;
    let _csrfToken_decorators;
    let _csrfToken_initializers = [];
    let _csrfToken_extraInitializers = [];
    return class AuthenticationBootstrapResponseDto extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _csrfToken_decorators = [ApiProperty({ description: 'Session-bound CSRF token also issued as a readable cookie.' })];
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
export { AuthenticationBootstrapResponseDto };
