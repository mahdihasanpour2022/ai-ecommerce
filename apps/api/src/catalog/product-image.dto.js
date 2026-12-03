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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductImageMetadataDto } from './product.dto.js';
import { ProductImageError } from './product-image.errors.js';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const MAX_DATABASE_INTEGER = 2_147_483_647;
let ProductImageMultipartRequestDto = (() => {
    let _file_decorators;
    let _file_initializers = [];
    let _file_extraInitializers = [];
    let _imageVersion_decorators;
    let _imageVersion_initializers = [];
    let _imageVersion_extraInitializers = [];
    let _variantId_decorators;
    let _variantId_initializers = [];
    let _variantId_extraInitializers = [];
    return class ProductImageMultipartRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _file_decorators = [ApiProperty({ type: 'string', format: 'binary' })];
            _imageVersion_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            _variantId_decorators = [ApiPropertyOptional({ type: 'string', format: 'uuid' })];
            __esDecorate(null, null, _file_decorators, { kind: "field", name: "file", static: false, private: false, access: { has: obj => "file" in obj, get: obj => obj.file, set: (obj, value) => { obj.file = value; } }, metadata: _metadata }, _file_initializers, _file_extraInitializers);
            __esDecorate(null, null, _imageVersion_decorators, { kind: "field", name: "imageVersion", static: false, private: false, access: { has: obj => "imageVersion" in obj, get: obj => obj.imageVersion, set: (obj, value) => { obj.imageVersion = value; } }, metadata: _metadata }, _imageVersion_initializers, _imageVersion_extraInitializers);
            __esDecorate(null, null, _variantId_decorators, { kind: "field", name: "variantId", static: false, private: false, access: { has: obj => "variantId" in obj, get: obj => obj.variantId, set: (obj, value) => { obj.variantId = value; } }, metadata: _metadata }, _variantId_initializers, _variantId_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        file = __runInitializers(this, _file_initializers, void 0);
        imageVersion = (__runInitializers(this, _file_extraInitializers), __runInitializers(this, _imageVersion_initializers, void 0));
        variantId = (__runInitializers(this, _imageVersion_extraInitializers), __runInitializers(this, _variantId_initializers, void 0));
        constructor() {
            __runInitializers(this, _variantId_extraInitializers);
        }
    };
})();
export { ProductImageMultipartRequestDto };
let ProductImageOrderRequestDto = (() => {
    let _imageIds_decorators;
    let _imageIds_initializers = [];
    let _imageIds_extraInitializers = [];
    let _imageVersion_decorators;
    let _imageVersion_initializers = [];
    let _imageVersion_extraInitializers = [];
    return class ProductImageOrderRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _imageIds_decorators = [ApiProperty({ type: 'string', format: 'uuid', isArray: true })];
            _imageVersion_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            __esDecorate(null, null, _imageIds_decorators, { kind: "field", name: "imageIds", static: false, private: false, access: { has: obj => "imageIds" in obj, get: obj => obj.imageIds, set: (obj, value) => { obj.imageIds = value; } }, metadata: _metadata }, _imageIds_initializers, _imageIds_extraInitializers);
            __esDecorate(null, null, _imageVersion_decorators, { kind: "field", name: "imageVersion", static: false, private: false, access: { has: obj => "imageVersion" in obj, get: obj => obj.imageVersion, set: (obj, value) => { obj.imageVersion = value; } }, metadata: _metadata }, _imageVersion_initializers, _imageVersion_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        imageIds = __runInitializers(this, _imageIds_initializers, void 0);
        imageVersion = (__runInitializers(this, _imageIds_extraInitializers), __runInitializers(this, _imageVersion_initializers, void 0));
        constructor() {
            __runInitializers(this, _imageVersion_extraInitializers);
        }
    };
})();
export { ProductImageOrderRequestDto };
let ProductImageCollectionResponseDto = (() => {
    let _imageVersion_decorators;
    let _imageVersion_initializers = [];
    let _imageVersion_extraInitializers = [];
    let _images_decorators;
    let _images_initializers = [];
    let _images_extraInitializers = [];
    return class ProductImageCollectionResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _imageVersion_decorators = [ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            _images_decorators = [ApiProperty({ type: () => ProductImageMetadataDto, isArray: true })];
            __esDecorate(null, null, _imageVersion_decorators, { kind: "field", name: "imageVersion", static: false, private: false, access: { has: obj => "imageVersion" in obj, get: obj => obj.imageVersion, set: (obj, value) => { obj.imageVersion = value; } }, metadata: _metadata }, _imageVersion_initializers, _imageVersion_extraInitializers);
            __esDecorate(null, null, _images_decorators, { kind: "field", name: "images", static: false, private: false, access: { has: obj => "images" in obj, get: obj => obj.images, set: (obj, value) => { obj.images = value; } }, metadata: _metadata }, _images_initializers, _images_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        imageVersion = __runInitializers(this, _imageVersion_initializers, void 0);
        images = (__runInitializers(this, _imageVersion_extraInitializers), __runInitializers(this, _images_initializers, void 0));
        constructor() {
            __runInitializers(this, _images_extraInitializers);
        }
    };
})();
export { ProductImageCollectionResponseDto };
export function parseProductImageUpload(files, body) {
    if (files === undefined ||
        files.length !== 1 ||
        files[0]?.fieldname !== 'file' ||
        body === null ||
        Array.isArray(body) ||
        typeof body !== 'object') {
        fail();
    }
    const record = body;
    const keys = Object.keys(record);
    if (keys.length < 1 || keys.length > 2 || !('imageVersion' in record))
        fail();
    if (keys.some((key) => key !== 'imageVersion' && key !== 'variantId'))
        fail();
    const variantId = record.variantId;
    if (variantId !== undefined && (typeof variantId !== 'string' || !UUID_PATTERN.test(variantId))) {
        fail();
    }
    return {
        file: files[0],
        imageVersion: parseCanonicalInteger(record.imageVersion),
        ...(variantId === undefined ? {} : { variantId }),
    };
}
export function parseProductImageOrder(body) {
    if (body === null || Array.isArray(body) || typeof body !== 'object')
        fail();
    const record = body;
    if (Object.keys(record).length !== 2 ||
        !Array.isArray(record.imageIds) ||
        !('imageVersion' in record)) {
        fail();
    }
    const imageIds = record.imageIds.map((id) => {
        if (typeof id !== 'string' || !UUID_PATTERN.test(id))
            fail();
        return id;
    });
    return { imageIds, imageVersion: parseJsonInteger(record.imageVersion) };
}
export function parseProductImageVersionQuery(query) {
    if (query === null || Array.isArray(query) || typeof query !== 'object')
        fail();
    const record = query;
    if (Object.keys(record).length !== 1 || !('imageVersion' in record))
        fail();
    return parseCanonicalInteger(record.imageVersion);
}
function parseCanonicalInteger(value) {
    if (typeof value !== 'string' || !/^[1-9]\d*$/u.test(value))
        fail();
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed > MAX_DATABASE_INTEGER)
        fail();
    return parsed;
}
function parseJsonInteger(value) {
    if (typeof value !== 'number' ||
        !Number.isInteger(value) ||
        value < 1 ||
        value > MAX_DATABASE_INTEGER) {
        fail();
    }
    return value;
}
function fail() {
    throw new ProductImageError('VALIDATION_FAILED');
}
