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
import { CategoryError } from './category.errors.js';
import { ProductImageMediaType } from '../generated/prisma/enums.js';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
let CreateCategoryRequestDto = (() => {
    let _file_decorators;
    let _file_initializers = [];
    let _file_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _parentId_decorators;
    let _parentId_initializers = [];
    let _parentId_extraInitializers = [];
    return class CreateCategoryRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _file_decorators = [ApiProperty({ type: 'string', format: 'binary' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 120, example: 'پوشاک زنانه' })];
            _parentId_decorators = [ApiPropertyOptional({ format: 'uuid', nullable: true, default: null })];
            __esDecorate(null, null, _file_decorators, { kind: "field", name: "file", static: false, private: false, access: { has: obj => "file" in obj, get: obj => obj.file, set: (obj, value) => { obj.file = value; } }, metadata: _metadata }, _file_initializers, _file_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _parentId_decorators, { kind: "field", name: "parentId", static: false, private: false, access: { has: obj => "parentId" in obj, get: obj => obj.parentId, set: (obj, value) => { obj.parentId = value; } }, metadata: _metadata }, _parentId_initializers, _parentId_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        file = __runInitializers(this, _file_initializers, void 0);
        name = (__runInitializers(this, _file_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        parentId = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _parentId_initializers, void 0));
        constructor() {
            __runInitializers(this, _parentId_extraInitializers);
        }
    };
})();
export { CreateCategoryRequestDto };
let UpdateCategoryRequestDto = (() => {
    let _file_decorators;
    let _file_initializers = [];
    let _file_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _parentId_decorators;
    let _parentId_initializers = [];
    let _parentId_extraInitializers = [];
    return class UpdateCategoryRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _file_decorators = [ApiPropertyOptional({ type: 'string', format: 'binary' })];
            _name_decorators = [ApiPropertyOptional({ minLength: 1, maxLength: 120, example: 'مانتو' })];
            _parentId_decorators = [ApiPropertyOptional({ format: 'uuid', nullable: true })];
            __esDecorate(null, null, _file_decorators, { kind: "field", name: "file", static: false, private: false, access: { has: obj => "file" in obj, get: obj => obj.file, set: (obj, value) => { obj.file = value; } }, metadata: _metadata }, _file_initializers, _file_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _parentId_decorators, { kind: "field", name: "parentId", static: false, private: false, access: { has: obj => "parentId" in obj, get: obj => obj.parentId, set: (obj, value) => { obj.parentId = value; } }, metadata: _metadata }, _parentId_initializers, _parentId_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        file = __runInitializers(this, _file_initializers, void 0);
        name = (__runInitializers(this, _file_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        parentId = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _parentId_initializers, void 0));
        constructor() {
            __runInitializers(this, _parentId_extraInitializers);
        }
    };
})();
export { UpdateCategoryRequestDto };
let CategoryImageMetadataDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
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
    return class CategoryImageMetadataDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _mediaType_decorators = [ApiProperty({ enum: ProductImageMediaType })];
            _byteSize_decorators = [ApiProperty({ minimum: 1, maximum: 409599 })];
            _width_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            _height_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _mediaType_decorators, { kind: "field", name: "mediaType", static: false, private: false, access: { has: obj => "mediaType" in obj, get: obj => obj.mediaType, set: (obj, value) => { obj.mediaType = value; } }, metadata: _metadata }, _mediaType_initializers, _mediaType_extraInitializers);
            __esDecorate(null, null, _byteSize_decorators, { kind: "field", name: "byteSize", static: false, private: false, access: { has: obj => "byteSize" in obj, get: obj => obj.byteSize, set: (obj, value) => { obj.byteSize = value; } }, metadata: _metadata }, _byteSize_initializers, _byteSize_extraInitializers);
            __esDecorate(null, null, _width_decorators, { kind: "field", name: "width", static: false, private: false, access: { has: obj => "width" in obj, get: obj => obj.width, set: (obj, value) => { obj.width = value; } }, metadata: _metadata }, _width_initializers, _width_extraInitializers);
            __esDecorate(null, null, _height_decorators, { kind: "field", name: "height", static: false, private: false, access: { has: obj => "height" in obj, get: obj => obj.height, set: (obj, value) => { obj.height = value; } }, metadata: _metadata }, _height_initializers, _height_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        mediaType = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _mediaType_initializers, void 0));
        byteSize = (__runInitializers(this, _mediaType_extraInitializers), __runInitializers(this, _byteSize_initializers, void 0));
        width = (__runInitializers(this, _byteSize_extraInitializers), __runInitializers(this, _width_initializers, void 0));
        height = (__runInitializers(this, _width_extraInitializers), __runInitializers(this, _height_initializers, void 0));
        constructor() {
            __runInitializers(this, _height_extraInitializers);
        }
    };
})();
export { CategoryImageMetadataDto };
let CategoryResponseDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _parentId_decorators;
    let _parentId_initializers = [];
    let _parentId_extraInitializers = [];
    let _level_decorators;
    let _level_initializers = [];
    let _level_extraInitializers = [];
    let _image_decorators;
    let _image_initializers = [];
    let _image_extraInitializers = [];
    let _children_decorators;
    let _children_initializers = [];
    let _children_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    return class CategoryResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 120 })];
            _parentId_decorators = [ApiProperty({ format: 'uuid', nullable: true })];
            _level_decorators = [ApiProperty({ minimum: 1, maximum: 6 })];
            _image_decorators = [ApiProperty({ type: () => CategoryImageMetadataDto, nullable: true })];
            _children_decorators = [ApiProperty({ type: () => CategoryResponseDto, isArray: true })];
            _createdAt_decorators = [ApiProperty({ format: 'date-time' })];
            _updatedAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _parentId_decorators, { kind: "field", name: "parentId", static: false, private: false, access: { has: obj => "parentId" in obj, get: obj => obj.parentId, set: (obj, value) => { obj.parentId = value; } }, metadata: _metadata }, _parentId_initializers, _parentId_extraInitializers);
            __esDecorate(null, null, _level_decorators, { kind: "field", name: "level", static: false, private: false, access: { has: obj => "level" in obj, get: obj => obj.level, set: (obj, value) => { obj.level = value; } }, metadata: _metadata }, _level_initializers, _level_extraInitializers);
            __esDecorate(null, null, _image_decorators, { kind: "field", name: "image", static: false, private: false, access: { has: obj => "image" in obj, get: obj => obj.image, set: (obj, value) => { obj.image = value; } }, metadata: _metadata }, _image_initializers, _image_extraInitializers);
            __esDecorate(null, null, _children_decorators, { kind: "field", name: "children", static: false, private: false, access: { has: obj => "children" in obj, get: obj => obj.children, set: (obj, value) => { obj.children = value; } }, metadata: _metadata }, _children_initializers, _children_extraInitializers);
            __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
            __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        name = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        parentId = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _parentId_initializers, void 0));
        level = (__runInitializers(this, _parentId_extraInitializers), __runInitializers(this, _level_initializers, void 0));
        image = (__runInitializers(this, _level_extraInitializers), __runInitializers(this, _image_initializers, void 0));
        children = (__runInitializers(this, _image_extraInitializers), __runInitializers(this, _children_initializers, void 0));
        createdAt = (__runInitializers(this, _children_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
        updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
})();
export { CategoryResponseDto };
function isRecord(value) {
    return value !== null && !Array.isArray(value) && typeof value === 'object';
}
function hasOnlyKeys(record, allowed) {
    return Object.keys(record).every((key) => allowed.includes(key));
}
export function parseCategoryId(value) {
    if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
        throw new CategoryError('VALIDATION_FAILED', ['categoryId']);
    }
    return value;
}
export function normalizeCategoryName(value) {
    if (typeof value !== 'string') {
        throw new CategoryError('VALIDATION_FAILED', ['name']);
    }
    const name = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
    const length = Array.from(name).length;
    const hasControl = Array.from(name).some((character) => {
        const point = character.codePointAt(0);
        return point !== undefined && (point < 32 || (point >= 127 && point <= 159));
    });
    if (length < 1 || length > 120 || hasControl) {
        throw new CategoryError('VALIDATION_FAILED', ['name']);
    }
    const nameKey = name.toUpperCase().toLowerCase();
    if (Array.from(nameKey).length > 256) {
        throw new CategoryError('VALIDATION_FAILED', ['name']);
    }
    return { name, nameKey };
}
function parseParentId(value) {
    if (value === null || value === '')
        return null;
    if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
        throw new CategoryError('VALIDATION_FAILED', ['parentId']);
    }
    return value;
}
export function parseCreateCategoryRequest(body, files) {
    if (!isRecord(body) || !hasOnlyKeys(body, ['name', 'parentId']) || !('name' in body)) {
        throw new CategoryError('VALIDATION_FAILED');
    }
    const file = parseFile(files, true);
    const normalized = normalizeCategoryName(body.name);
    return {
        ...normalized,
        parentId: 'parentId' in body ? parseParentId(body.parentId) : null,
        file,
    };
}
export function parseUpdateCategoryRequest(body, files) {
    const file = parseFile(files, false);
    if (!isRecord(body) ||
        !hasOnlyKeys(body, ['name', 'parentId']) ||
        (Object.keys(body).length === 0 && file === undefined)) {
        throw new CategoryError('VALIDATION_FAILED');
    }
    const normalized = 'name' in body ? normalizeCategoryName(body.name) : undefined;
    return {
        ...(normalized ?? {}),
        ...('parentId' in body ? { parentId: parseParentId(body.parentId) } : {}),
        ...(file === undefined ? {} : { file }),
    };
}
function parseFile(files, required) {
    if (files === undefined || files.length === 0) {
        if (required)
            throw new CategoryError('CATEGORY_IMAGE_REQUIRED', ['file']);
        return undefined;
    }
    if (files.length !== 1 || files[0]?.fieldname !== 'file') {
        throw new CategoryError('VALIDATION_FAILED', ['file']);
    }
    return files[0];
}
