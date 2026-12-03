var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
import { Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { parseUpdatePriceDisplaySettingRequest, PriceDisplaySettingResponseDto, UpdatePriceDisplaySettingRequestDto, } from './price-display-setting.dto.js';
import { PriceDisplaySettingError, toPriceDisplaySettingHttpException, } from './price-display-setting.errors.js';
import { ApiSuccess } from '../http/api-response.js';
let AdminPriceDisplaySettingController = (() => {
    let _classDecorators = [ApiTags('panel / settings'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog/settings/price-display-unit')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _read_decorators;
    let _update_decorators;
    var AdminPriceDisplaySettingController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _read_decorators = [Get(), ApiSuccess({
                    code: 'PRICE_DISPLAY_UNIT_FETCHED',
                    message: 'واحد نمایش قیمت با موفقیت دریافت شد.',
                    kind: 'single',
                }), CatalogPermission('catalog.read'), ApiOperation({ summary: 'Return the global catalog price display/input unit' }), ApiResponse({ status: 200, type: PriceDisplaySettingResponseDto }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Current authentication failure.' }), ApiResponse({ status: 403, type: ApiErrorDto, description: 'INSUFFICIENT_PERMISSION.' }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            _update_decorators = [Put(), ApiSuccess({
                    code: 'PRICE_DISPLAY_UNIT_UPDATED',
                    message: 'واحد نمایش قیمت با موفقیت به‌روزرسانی شد.',
                    kind: 'single',
                }), CatalogPermission('settings.price.display.unit.update'), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
                    schema: { type: 'string' },
                }), ApiOperation({
                    summary: 'Replace the global catalog price display/input unit',
                    description: 'Requires settings.price.display.unit.update. This preference never changes canonical Product rial prices.',
                }), ApiBody({ type: UpdatePriceDisplaySettingRequestDto }), ApiResponse({ status: 200, type: PriceDisplaySettingResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Current authentication failure.' }), ApiResponse({
                    status: 403,
                    type: ApiErrorDto,
                    description: 'INSUFFICIENT_PERMISSION or CSRF_VALIDATION_FAILED.',
                }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            __esDecorate(this, null, _read_decorators, { kind: "method", name: "read", static: false, private: false, access: { has: obj => "read" in obj, get: obj => obj.read }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: obj => "update" in obj, get: obj => obj.update }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            AdminPriceDisplaySettingController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        settings = __runInitializers(this, _instanceExtraInitializers);
        constructor(settings) {
            this.settings = settings;
        }
        read() {
            return this.handle(() => this.settings.read());
        }
        update(body) {
            return this.handle(() => this.settings.update(parseUpdatePriceDisplaySettingRequest(body)));
        }
        async handle(work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof PriceDisplaySettingError) {
                    throw toPriceDisplaySettingHttpException(error);
                }
                throw safeInternalHttpException();
            }
        }
    };
    return AdminPriceDisplaySettingController = _classThis;
})();
export { AdminPriceDisplaySettingController };
let PublicPriceDisplaySettingController = (() => {
    let _classDecorators = [ApiTags('site / settings'), Controller('catalog/settings/price-display-unit')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _read_decorators;
    var PublicPriceDisplaySettingController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _read_decorators = [Get(), ApiSuccess({
                    code: 'PRICE_DISPLAY_UNIT_FETCHED',
                    message: 'واحد نمایش قیمت با موفقیت دریافت شد.',
                    kind: 'single',
                }), ApiOperation({ summary: 'Return the public catalog price display unit' }), ApiResponse({ status: 200, type: PriceDisplaySettingResponseDto }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            __esDecorate(this, null, _read_decorators, { kind: "method", name: "read", static: false, private: false, access: { has: obj => "read" in obj, get: obj => obj.read }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            PublicPriceDisplaySettingController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        settings = __runInitializers(this, _instanceExtraInitializers);
        constructor(settings) {
            this.settings = settings;
        }
        async read() {
            try {
                return await this.settings.read();
            }
            catch {
                throw safeInternalHttpException();
            }
        }
    };
    return PublicPriceDisplaySettingController = _classThis;
})();
export { PublicPriceDisplaySettingController };
