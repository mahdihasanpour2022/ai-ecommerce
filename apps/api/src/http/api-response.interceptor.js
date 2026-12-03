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
import { Injectable } from '@nestjs/common';
import { map } from 'rxjs';
import { API_SUCCESS_METADATA, RAW_API_RESPONSE_METADATA, } from './api-response.js';
const DEFAULT_SUCCESS = {
    code: 'OPERATION_SUCCESS',
    message: 'عملیات با موفقیت انجام شد.',
    kind: 'single',
};
let ApiResponseInterceptor = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ApiResponseInterceptor = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ApiResponseInterceptor = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        reflector;
        constructor(reflector) {
            this.reflector = reflector;
        }
        intercept(context, next) {
            const raw = this.reflector.getAllAndOverride(RAW_API_RESPONSE_METADATA, [
                context.getHandler(),
                context.getClass(),
            ]);
            if (raw)
                return next.handle();
            const metadata = this.reflector.getAllAndOverride(API_SUCCESS_METADATA, [
                context.getHandler(),
                context.getClass(),
            ]) ?? DEFAULT_SUCCESS;
            const response = context.switchToHttp().getResponse();
            return next
                .handle()
                .pipe(map((payload) => buildSuccessResponse(response.statusCode, metadata, payload)));
        }
    };
    return ApiResponseInterceptor = _classThis;
})();
export { ApiResponseInterceptor };
export function buildSuccessResponse(statusCode, metadata, payload) {
    if (metadata.kind === 'page') {
        const page = pageFrom(payload);
        return {
            statusCode,
            hasError: false,
            message: metadata.message,
            code: metadata.code,
            count: page.totalItems,
            result: page.items,
            singleResult: null,
            page: page.page,
            pageSize: page.pageSize,
            totalItems: page.totalItems,
            totalPages: page.totalPages,
            details: null,
        };
    }
    const collection = metadata.kind === 'collection';
    const single = metadata.kind === 'single';
    const count = collection
        ? Array.isArray(payload)
            ? payload.length
            : countFrom(payload, metadata.countProperty)
        : metadata.countProperty
            ? countFrom(payload, metadata.countProperty)
            : 0;
    return {
        statusCode,
        hasError: false,
        message: metadata.message,
        code: metadata.code,
        count,
        result: collection ? payload : null,
        singleResult: single ? payload : null,
        details: null,
    };
}
function pageFrom(payload) {
    if (typeof payload !== 'object' || payload === null)
        throw new Error('Invalid page payload.');
    const record = payload;
    if (!Array.isArray(record.items) ||
        !positiveInteger(record.page) ||
        !positiveInteger(record.pageSize) ||
        !nonNegativeInteger(record.totalItems) ||
        !nonNegativeInteger(record.totalPages)) {
        throw new Error('Invalid page payload.');
    }
    return {
        items: record.items,
        page: record.page,
        pageSize: record.pageSize,
        totalItems: record.totalItems,
        totalPages: record.totalPages,
    };
}
function positiveInteger(value) {
    return Number.isSafeInteger(value) && value > 0;
}
function nonNegativeInteger(value) {
    return Number.isSafeInteger(value) && value >= 0;
}
function countFrom(payload, property) {
    if (!property || typeof payload !== 'object' || payload === null)
        return 0;
    const value = payload[property];
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}
