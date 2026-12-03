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
import { PriceDisplayUnit } from '../generated/prisma/enums.js';
import { PriceDisplaySettingError } from './price-display-setting.errors.js';
const PRICE_DISPLAY_UNITS = new Set(Object.values(PriceDisplayUnit));
let UpdatePriceDisplaySettingRequestDto = (() => {
    let _unit_decorators;
    let _unit_initializers = [];
    let _unit_extraInitializers = [];
    return class UpdatePriceDisplaySettingRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _unit_decorators = [ApiProperty({ enum: PriceDisplayUnit })];
            __esDecorate(null, null, _unit_decorators, { kind: "field", name: "unit", static: false, private: false, access: { has: obj => "unit" in obj, get: obj => obj.unit, set: (obj, value) => { obj.unit = value; } }, metadata: _metadata }, _unit_initializers, _unit_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        unit = __runInitializers(this, _unit_initializers, void 0);
        constructor() {
            __runInitializers(this, _unit_extraInitializers);
        }
    };
})();
export { UpdatePriceDisplaySettingRequestDto };
let PriceDisplaySettingResponseDto = (() => {
    let _unit_decorators;
    let _unit_initializers = [];
    let _unit_extraInitializers = [];
    return class PriceDisplaySettingResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _unit_decorators = [ApiProperty({ enum: PriceDisplayUnit })];
            __esDecorate(null, null, _unit_decorators, { kind: "field", name: "unit", static: false, private: false, access: { has: obj => "unit" in obj, get: obj => obj.unit, set: (obj, value) => { obj.unit = value; } }, metadata: _metadata }, _unit_initializers, _unit_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        unit = __runInitializers(this, _unit_initializers, void 0);
        constructor() {
            __runInitializers(this, _unit_extraInitializers);
        }
    };
})();
export { PriceDisplaySettingResponseDto };
export function parseUpdatePriceDisplaySettingRequest(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object')
        fail();
    const record = body;
    if (Object.keys(record).length !== 1 ||
        !('unit' in record) ||
        typeof record.unit !== 'string' ||
        !PRICE_DISPLAY_UNITS.has(record.unit)) {
        fail();
    }
    return { unit: record.unit };
}
function fail() {
    throw new PriceDisplaySettingError('VALIDATION_FAILED');
}
