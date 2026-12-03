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
import { Controller, Put, UseGuards } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CatalogAccessGuard, CatalogPermission } from './catalog-access.guard.js';
import { parseUpdateInventoryRequest, UpdateInventoryRequestDto, UpdateInventoryResponseDto, } from './inventory.dto.js';
import { InventoryError, toInventoryHttpException } from './inventory.errors.js';
import { parseCatalogUuid } from './product.dto.js';
import { ProductError } from './product.errors.js';
import { ApiSuccess } from '../http/api-response.js';
let InventoryController = (() => {
    let _classDecorators = [ApiTags('panel / inventory'), ApiCookieAuth('adminAccess'), UseGuards(CatalogAccessGuard), Controller('admin/catalog')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _update_decorators;
    var InventoryController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _update_decorators = [Put('variants/:variantId/inventory'), ApiSuccess({
                    code: 'INVENTORY_UPDATED',
                    message: 'موجودی با موفقیت به‌روزرسانی شد.',
                    kind: 'single',
                }), CatalogPermission('inventory.update'), ApiHeader({
                    name: 'X-CSRF-Token',
                    required: true,
                    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
                    schema: { type: 'string' },
                }), ApiOperation({
                    summary: 'Set absolute Variant on-hand quantity using the last-read Inventory version',
                    description: 'Requires inventory.update. A stale version returns INVENTORY_VERSION_CONFLICT without current stock values.',
                }), ApiParam({ name: 'variantId', format: 'uuid' }), ApiBody({ type: UpdateInventoryRequestDto }), ApiResponse({ status: 200, type: UpdateInventoryResponseDto }), ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' }), ApiResponse({ status: 401, type: ApiErrorDto, description: 'Current authentication failure.' }), ApiResponse({
                    status: 403,
                    type: ApiErrorDto,
                    description: 'INSUFFICIENT_PERMISSION or CSRF_VALIDATION_FAILED.',
                }), ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_VARIANT_NOT_FOUND.' }), ApiResponse({
                    status: 409,
                    type: ApiErrorDto,
                    description: 'PRODUCT_LIFECYCLE_CONFLICT or INVENTORY_VERSION_CONFLICT.',
                }), ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })];
            __esDecorate(this, null, _update_decorators, { kind: "method", name: "update", static: false, private: false, access: { has: obj => "update" in obj, get: obj => obj.update }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            InventoryController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        inventory = __runInitializers(this, _instanceExtraInitializers);
        constructor(inventory) {
            this.inventory = inventory;
        }
        async update(variantId, body) {
            try {
                return await this.inventory.update(parseCatalogUuid(variantId, 'variantId'), parseUpdateInventoryRequest(body));
            }
            catch (error) {
                if (error instanceof InventoryError)
                    throw toInventoryHttpException(error);
                if (error instanceof ProductError && error.code === 'VALIDATION_FAILED') {
                    throw toInventoryHttpException(new InventoryError('VALIDATION_FAILED'));
                }
                throw safeInternalHttpException();
            }
        }
    };
    return InventoryController = _classThis;
})();
export { InventoryController };
