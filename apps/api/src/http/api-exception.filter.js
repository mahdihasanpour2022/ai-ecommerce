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
import { Catch, HttpException, HttpStatus } from '@nestjs/common';
const FALLBACKS = {
    400: { code: 'BAD_REQUEST', message: 'درخواست ارسال‌شده معتبر نیست.' },
    401: { code: 'UNAUTHORIZED', message: 'برای انجام این درخواست باید وارد حساب شوید.' },
    403: { code: 'FORBIDDEN', message: 'اجازه انجام این درخواست را ندارید.' },
    404: { code: 'NOT_FOUND', message: 'منبع درخواستی پیدا نشد.' },
    409: { code: 'CONFLICT', message: 'درخواست با وضعیت فعلی منبع سازگار نیست.' },
    413: { code: 'PAYLOAD_TOO_LARGE', message: 'حجم اطلاعات ارسالی بیش از حد مجاز است.' },
    415: { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'نوع فایل ارسالی پشتیبانی نمی‌شود.' },
    422: { code: 'VALIDATION_FAILED', message: 'اطلاعات واردشده معتبر نیست.' },
    429: { code: 'TOO_MANY_REQUESTS', message: 'تعداد درخواست‌ها بیش از حد مجاز است.' },
    503: { code: 'SERVICE_UNAVAILABLE', message: 'سرویس موقتاً در دسترس نیست.' },
};
const INTERNAL = { code: 'INTERNAL_SERVER_ERROR', message: 'خطای داخلی سرور رخ داد.' };
let ApiExceptionFilter = (() => {
    let _classDecorators = [Catch()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ApiExceptionFilter = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ApiExceptionFilter = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        adapterHost;
        constructor(adapterHost) {
            this.adapterHost = adapterHost;
        }
        catch(exception, host) {
            const http = host.switchToHttp();
            const response = http.getResponse();
            const statusCode = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
            const raw = exception instanceof HttpException ? exception.getResponse() : null;
            const body = buildErrorResponse(statusCode, raw);
            this.adapterHost.httpAdapter.reply(response, body, statusCode);
        }
    };
    return ApiExceptionFilter = _classThis;
})();
export { ApiExceptionFilter };
export function buildErrorResponse(statusCode, raw) {
    const record = typeof raw === 'object' && raw !== null ? raw : null;
    const fallback = FALLBACKS[statusCode] ?? INTERNAL;
    const message = record?.message;
    const code = record?.code;
    return {
        statusCode,
        hasError: true,
        message: typeof message === 'string' && message.trim().length > 0 ? message : fallback.message,
        code: typeof code === 'string' && /^[A-Z][A-Z0-9_]{0,127}$/u.test(code) ? code : fallback.code,
        count: 0,
        result: null,
        singleResult: null,
        details: record && 'details' in record ? (record.details ?? null) : null,
    };
}
