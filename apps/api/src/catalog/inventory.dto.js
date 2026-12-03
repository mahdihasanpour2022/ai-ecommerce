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
import { InventoryError } from './inventory.errors.js';
const MAX_DATABASE_INTEGER = 2_147_483_647;
let UpdateInventoryRequestDto = (() => {
    let _onHandQuantity_decorators;
    let _onHandQuantity_initializers = [];
    let _onHandQuantity_extraInitializers = [];
    let _version_decorators;
    let _version_initializers = [];
    let _version_extraInitializers = [];
    return class UpdateInventoryRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _onHandQuantity_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })];
            _version_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            __esDecorate(null, null, _onHandQuantity_decorators, { kind: "field", name: "onHandQuantity", static: false, private: false, access: { has: obj => "onHandQuantity" in obj, get: obj => obj.onHandQuantity, set: (obj, value) => { obj.onHandQuantity = value; } }, metadata: _metadata }, _onHandQuantity_initializers, _onHandQuantity_extraInitializers);
            __esDecorate(null, null, _version_decorators, { kind: "field", name: "version", static: false, private: false, access: { has: obj => "version" in obj, get: obj => obj.version, set: (obj, value) => { obj.version = value; } }, metadata: _metadata }, _version_initializers, _version_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        onHandQuantity = __runInitializers(this, _onHandQuantity_initializers, void 0);
        version = (__runInitializers(this, _onHandQuantity_extraInitializers), __runInitializers(this, _version_initializers, void 0));
        constructor() {
            __runInitializers(this, _version_extraInitializers);
        }
    };
})();
export { UpdateInventoryRequestDto };
let UpdateInventoryResponseDto = (() => {
    let _onHandQuantity_decorators;
    let _onHandQuantity_initializers = [];
    let _onHandQuantity_extraInitializers = [];
    let _version_decorators;
    let _version_initializers = [];
    let _version_extraInitializers = [];
    return class UpdateInventoryResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _onHandQuantity_decorators = [ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })];
            _version_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            __esDecorate(null, null, _onHandQuantity_decorators, { kind: "field", name: "onHandQuantity", static: false, private: false, access: { has: obj => "onHandQuantity" in obj, get: obj => obj.onHandQuantity, set: (obj, value) => { obj.onHandQuantity = value; } }, metadata: _metadata }, _onHandQuantity_initializers, _onHandQuantity_extraInitializers);
            __esDecorate(null, null, _version_decorators, { kind: "field", name: "version", static: false, private: false, access: { has: obj => "version" in obj, get: obj => obj.version, set: (obj, value) => { obj.version = value; } }, metadata: _metadata }, _version_initializers, _version_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        onHandQuantity = __runInitializers(this, _onHandQuantity_initializers, void 0);
        version = (__runInitializers(this, _onHandQuantity_extraInitializers), __runInitializers(this, _version_initializers, void 0));
        constructor() {
            __runInitializers(this, _version_extraInitializers);
        }
    };
})();
export { UpdateInventoryResponseDto };
export function parseUpdateInventoryRequest(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object')
        fail();
    const record = body;
    const keys = Object.keys(record);
    if (keys.length !== 2 ||
        !keys.includes('onHandQuantity') ||
        !keys.includes('version') ||
        !isBoundedInteger(record.onHandQuantity, 0) ||
        !isBoundedInteger(record.version, 1)) {
        fail();
    }
    return {
        onHandQuantity: record.onHandQuantity,
        version: record.version,
    };
}
function isBoundedInteger(value, minimum) {
    return (typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= minimum &&
        value <= MAX_DATABASE_INTEGER);
}
function fail() {
    throw new InventoryError('VALIDATION_FAILED');
}
