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
import { ProductImageMediaType } from '../generated/prisma/enums.js';
import { BannerError } from './banner.errors.js';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
let CreateBannerRequestDto = (() => {
    let _file_decorators;
    let _file_initializers = [];
    let _file_extraInitializers = [];
    let _alt_decorators;
    let _alt_initializers = [];
    let _alt_extraInitializers = [];
    return class CreateBannerRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _file_decorators = [ApiProperty({ type: 'string', format: 'binary' })];
            _alt_decorators = [ApiProperty({ required: false, nullable: true, minLength: 1, maxLength: 160 })];
            __esDecorate(null, null, _file_decorators, { kind: "field", name: "file", static: false, private: false, access: { has: obj => "file" in obj, get: obj => obj.file, set: (obj, value) => { obj.file = value; } }, metadata: _metadata }, _file_initializers, _file_extraInitializers);
            __esDecorate(null, null, _alt_decorators, { kind: "field", name: "alt", static: false, private: false, access: { has: obj => "alt" in obj, get: obj => obj.alt, set: (obj, value) => { obj.alt = value; } }, metadata: _metadata }, _alt_initializers, _alt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        file = __runInitializers(this, _file_initializers, void 0);
        alt = (__runInitializers(this, _file_extraInitializers), __runInitializers(this, _alt_initializers, void 0));
        constructor() {
            __runInitializers(this, _alt_extraInitializers);
        }
    };
})();
export { CreateBannerRequestDto };
let UpdateBannerRequestDto = (() => {
    let _file_decorators;
    let _file_initializers = [];
    let _file_extraInitializers = [];
    let _alt_decorators;
    let _alt_initializers = [];
    let _alt_extraInitializers = [];
    return class UpdateBannerRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _file_decorators = [ApiProperty({ type: 'string', format: 'binary', required: false })];
            _alt_decorators = [ApiProperty({ required: false, nullable: true, minLength: 1, maxLength: 160 })];
            __esDecorate(null, null, _file_decorators, { kind: "field", name: "file", static: false, private: false, access: { has: obj => "file" in obj, get: obj => obj.file, set: (obj, value) => { obj.file = value; } }, metadata: _metadata }, _file_initializers, _file_extraInitializers);
            __esDecorate(null, null, _alt_decorators, { kind: "field", name: "alt", static: false, private: false, access: { has: obj => "alt" in obj, get: obj => obj.alt, set: (obj, value) => { obj.alt = value; } }, metadata: _metadata }, _alt_initializers, _alt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        file = __runInitializers(this, _file_initializers, void 0);
        alt = (__runInitializers(this, _file_extraInitializers), __runInitializers(this, _alt_initializers, void 0));
        constructor() {
            __runInitializers(this, _alt_extraInitializers);
        }
    };
})();
export { UpdateBannerRequestDto };
let BannerResponseDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _src_decorators;
    let _src_initializers = [];
    let _src_extraInitializers = [];
    let _alt_decorators;
    let _alt_initializers = [];
    let _alt_extraInitializers = [];
    let _mediaType_decorators;
    let _mediaType_initializers = [];
    let _mediaType_extraInitializers = [];
    let _byteSize_decorators;
    let _byteSize_initializers = [];
    let _byteSize_extraInitializers = [];
    let _width_decorators;
    let _width_initializers = [];
    let _width_extraInitializers = [];
    let _height_decorators;
    let _height_initializers = [];
    let _height_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    return class BannerResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _src_decorators = [ApiProperty({ example: '/api/v1/catalog/banners/00000000-0000-4000-8000-000000000000/content' })];
            _alt_decorators = [ApiProperty({ nullable: true, minLength: 1, maxLength: 160 })];
            _mediaType_decorators = [ApiProperty({ enum: ProductImageMediaType })];
            _byteSize_decorators = [ApiProperty({ minimum: 1, maximum: 1_048_575 })];
            _width_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            _height_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            _createdAt_decorators = [ApiProperty({ format: 'date-time' })];
            _updatedAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _src_decorators, { kind: "field", name: "src", static: false, private: false, access: { has: obj => "src" in obj, get: obj => obj.src, set: (obj, value) => { obj.src = value; } }, metadata: _metadata }, _src_initializers, _src_extraInitializers);
            __esDecorate(null, null, _alt_decorators, { kind: "field", name: "alt", static: false, private: false, access: { has: obj => "alt" in obj, get: obj => obj.alt, set: (obj, value) => { obj.alt = value; } }, metadata: _metadata }, _alt_initializers, _alt_extraInitializers);
            __esDecorate(null, null, _mediaType_decorators, { kind: "field", name: "mediaType", static: false, private: false, access: { has: obj => "mediaType" in obj, get: obj => obj.mediaType, set: (obj, value) => { obj.mediaType = value; } }, metadata: _metadata }, _mediaType_initializers, _mediaType_extraInitializers);
            __esDecorate(null, null, _byteSize_decorators, { kind: "field", name: "byteSize", static: false, private: false, access: { has: obj => "byteSize" in obj, get: obj => obj.byteSize, set: (obj, value) => { obj.byteSize = value; } }, metadata: _metadata }, _byteSize_initializers, _byteSize_extraInitializers);
            __esDecorate(null, null, _width_decorators, { kind: "field", name: "width", static: false, private: false, access: { has: obj => "width" in obj, get: obj => obj.width, set: (obj, value) => { obj.width = value; } }, metadata: _metadata }, _width_initializers, _width_extraInitializers);
            __esDecorate(null, null, _height_decorators, { kind: "field", name: "height", static: false, private: false, access: { has: obj => "height" in obj, get: obj => obj.height, set: (obj, value) => { obj.height = value; } }, metadata: _metadata }, _height_initializers, _height_extraInitializers);
            __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
            __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        src = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _src_initializers, void 0));
        alt = (__runInitializers(this, _src_extraInitializers), __runInitializers(this, _alt_initializers, void 0));
        mediaType = (__runInitializers(this, _alt_extraInitializers), __runInitializers(this, _mediaType_initializers, void 0));
        byteSize = (__runInitializers(this, _mediaType_extraInitializers), __runInitializers(this, _byteSize_initializers, void 0));
        width = (__runInitializers(this, _byteSize_extraInitializers), __runInitializers(this, _width_initializers, void 0));
        height = (__runInitializers(this, _width_extraInitializers), __runInitializers(this, _height_initializers, void 0));
        createdAt = (__runInitializers(this, _height_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
        updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
})();
export { BannerResponseDto };
// شناسه بنر را پیش از ورود به لایه سرویس محدود می‌کند.
export function parseBannerId(value) {
    if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
        throw new BannerError('VALIDATION_FAILED', ['bannerId']);
    }
    return value;
}
// فقط یک فایل با نام قراردادی file را می‌پذیرد.
export function parseCreateBannerRequest(files, body) {
    const record = bannerBody(body);
    const file = bannerFile(files, true);
    if (file === undefined)
        throw new BannerError('BANNER_IMAGE_REQUIRED', ['file']);
    return { file, alt: bannerAlt(record.alt) };
}
export function parseUpdateBannerRequest(files, body) {
    const record = bannerBody(body);
    const file = bannerFile(files, false);
    if (file === undefined && !('alt' in record))
        throw new BannerError('VALIDATION_FAILED');
    return {
        ...(file === undefined ? {} : { file }),
        ...('alt' in record ? { alt: bannerAlt(record.alt) } : {}),
    };
}
function bannerBody(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object') {
        throw new BannerError('VALIDATION_FAILED');
    }
    const record = body;
    if (!Object.keys(record).every((key) => key === 'alt')) {
        throw new BannerError('VALIDATION_FAILED');
    }
    return record;
}
function bannerFile(files, required) {
    if (files === undefined || files.length === 0) {
        if (required)
            throw new BannerError('BANNER_IMAGE_REQUIRED', ['file']);
        return undefined;
    }
    if (files.length !== 1 || files[0]?.fieldname !== 'file') {
        throw new BannerError('VALIDATION_FAILED', ['file']);
    }
    return files[0];
}
function bannerAlt(value) {
    if (value === undefined || value === null || value === '')
        return null;
    if (typeof value !== 'string')
        throw new BannerError('VALIDATION_FAILED', ['alt']);
    const normalized = value.trim();
    if (normalized.length === 0)
        return null;
    if (normalized.length > 160)
        throw new BannerError('VALIDATION_FAILED', ['alt']);
    return normalized;
}
