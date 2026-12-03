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
import { ProductStatus } from '../generated/prisma/enums.js';
import { ProductOptionError } from './product-option.errors.js';
const PERSIAN_COLOR_NAME_PATTERN = /^[\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]+(?:[ \u200C][\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]+)*$/u;
const ENGLISH_COLOR_NAME_PATTERN = /^[A-Za-z]+$/u;
const ENGLISH_SIZE_NAME_PATTERN = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/u;
const ENGLISH_TAG_NAME_PATTERN = /^[a-z]+(?:_[a-z]+)*$/u;
const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/u;
let PublicProductColorOptionDto = (() => {
    let _member_decorators;
    let _member_initializers = [];
    let _member_extraInitializers = [];
    let _member_decorators_1;
    let _member_initializers_1 = [];
    let _member_extraInitializers_1 = [];
    let _member_decorators_2;
    let _member_initializers_2 = [];
    let _member_extraInitializers_2 = [];
    return class PublicProductColorOptionDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _member_decorators = [ApiProperty({ minLength: 1, maxLength: 80, example: 'آبی' })];
            _member_decorators_1 = [ApiProperty({ minLength: 1, maxLength: 80, pattern: '^[a-z][a-z0-9-]{0,79}$', example: 'blue' })];
            _member_decorators_2 = [ApiProperty({ pattern: '^#[0-9A-F]{6}$', example: '#2563EB' })];
            __esDecorate(null, null, _member_decorators, { kind: "field", name: 'persian-color-name', static: false, private: false, access: { has: obj => 'persian-color-name' in obj, get: obj => obj['persian-color-name'], set: (obj, value) => { obj['persian-color-name'] = value; } }, metadata: _metadata }, _member_initializers, _member_extraInitializers);
            __esDecorate(null, null, _member_decorators_1, { kind: "field", name: 'english-color-name', static: false, private: false, access: { has: obj => 'english-color-name' in obj, get: obj => obj['english-color-name'], set: (obj, value) => { obj['english-color-name'] = value; } }, metadata: _metadata }, _member_initializers_1, _member_extraInitializers_1);
            __esDecorate(null, null, _member_decorators_2, { kind: "field", name: 'hex-code', static: false, private: false, access: { has: obj => 'hex-code' in obj, get: obj => obj['hex-code'], set: (obj, value) => { obj['hex-code'] = value; } }, metadata: _metadata }, _member_initializers_2, _member_extraInitializers_2);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        'persian-color-name' = __runInitializers(this, _member_initializers, void 0);
        'english-color-name' = (__runInitializers(this, _member_extraInitializers), __runInitializers(this, _member_initializers_1, void 0));
        'hex-code' = (__runInitializers(this, _member_extraInitializers_1), __runInitializers(this, _member_initializers_2, void 0));
        constructor() {
            __runInitializers(this, _member_extraInitializers_2);
        }
    };
})();
export { PublicProductColorOptionDto };
let ProductColorRequestDto = (() => {
    let _persianName_decorators;
    let _persianName_initializers = [];
    let _persianName_extraInitializers = [];
    let _englishName_decorators;
    let _englishName_initializers = [];
    let _englishName_extraInitializers = [];
    let _hexCode_decorators;
    let _hexCode_initializers = [];
    let _hexCode_extraInitializers = [];
    return class ProductColorRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _persianName_decorators = [ApiProperty({ minLength: 1, maxLength: 80, pattern: PERSIAN_COLOR_NAME_PATTERN.source, example: 'آبی' })];
            _englishName_decorators = [ApiProperty({ minLength: 1, maxLength: 80, pattern: ENGLISH_COLOR_NAME_PATTERN.source, example: 'blue' })];
            _hexCode_decorators = [ApiProperty({ pattern: '^#[0-9A-Fa-f]{6}$', example: '#2563EB' })];
            __esDecorate(null, null, _persianName_decorators, { kind: "field", name: "persianName", static: false, private: false, access: { has: obj => "persianName" in obj, get: obj => obj.persianName, set: (obj, value) => { obj.persianName = value; } }, metadata: _metadata }, _persianName_initializers, _persianName_extraInitializers);
            __esDecorate(null, null, _englishName_decorators, { kind: "field", name: "englishName", static: false, private: false, access: { has: obj => "englishName" in obj, get: obj => obj.englishName, set: (obj, value) => { obj.englishName = value; } }, metadata: _metadata }, _englishName_initializers, _englishName_extraInitializers);
            __esDecorate(null, null, _hexCode_decorators, { kind: "field", name: "hexCode", static: false, private: false, access: { has: obj => "hexCode" in obj, get: obj => obj.hexCode, set: (obj, value) => { obj.hexCode = value; } }, metadata: _metadata }, _hexCode_initializers, _hexCode_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        persianName = __runInitializers(this, _persianName_initializers, void 0);
        englishName = (__runInitializers(this, _persianName_extraInitializers), __runInitializers(this, _englishName_initializers, void 0));
        hexCode = (__runInitializers(this, _englishName_extraInitializers), __runInitializers(this, _hexCode_initializers, void 0));
        constructor() {
            __runInitializers(this, _hexCode_extraInitializers);
        }
    };
})();
export { ProductColorRequestDto };
let ProductSizeRequestDto = (() => {
    let _englishName_decorators;
    let _englishName_initializers = [];
    let _englishName_extraInitializers = [];
    return class ProductSizeRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _englishName_decorators = [ApiProperty({ minLength: 1, maxLength: 80, pattern: ENGLISH_SIZE_NAME_PATTERN.source, example: 'x-large' })];
            __esDecorate(null, null, _englishName_decorators, { kind: "field", name: "englishName", static: false, private: false, access: { has: obj => "englishName" in obj, get: obj => obj.englishName, set: (obj, value) => { obj.englishName = value; } }, metadata: _metadata }, _englishName_initializers, _englishName_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        englishName = __runInitializers(this, _englishName_initializers, void 0);
        constructor() {
            __runInitializers(this, _englishName_extraInitializers);
        }
    };
})();
export { ProductSizeRequestDto };
let ProductTagRequestDto = (() => {
    let _englishName_decorators;
    let _englishName_initializers = [];
    let _englishName_extraInitializers = [];
    return class ProductTagRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _englishName_decorators = [ApiProperty({ minLength: 1, maxLength: 80, pattern: ENGLISH_TAG_NAME_PATTERN.source, example: 'red_cap' })];
            __esDecorate(null, null, _englishName_decorators, { kind: "field", name: "englishName", static: false, private: false, access: { has: obj => "englishName" in obj, get: obj => obj.englishName, set: (obj, value) => { obj.englishName = value; } }, metadata: _metadata }, _englishName_initializers, _englishName_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        englishName = __runInitializers(this, _englishName_initializers, void 0);
        constructor() {
            __runInitializers(this, _englishName_extraInitializers);
        }
    };
})();
export { ProductTagRequestDto };
export function parseProductColorRequest(value) {
    if (typeof value !== 'object' || value === null || Array.isArray(value))
        validationFailed();
    const record = value;
    if (Object.keys(record).length !== 3 ||
        !['persianName', 'englishName', 'hexCode'].every((key) => key in record)) {
        validationFailed();
    }
    const persianName = normalizedRequiredString(record.persianName, 80);
    const englishName = normalizedRequiredString(record.englishName, 80);
    const hexCode = normalizedRequiredString(record.hexCode, 7);
    if (!PERSIAN_COLOR_NAME_PATTERN.test(persianName) ||
        !ENGLISH_COLOR_NAME_PATTERN.test(englishName) ||
        !HEX_COLOR_PATTERN.test(hexCode)) {
        validationFailed();
    }
    return {
        persianName,
        englishName: englishName.toLowerCase(),
        hexCode: hexCode.toUpperCase(),
    };
}
function normalizedRequiredString(value, maximumLength, fail = validationFailed) {
    if (typeof value !== 'string')
        fail();
    const normalized = value.normalize('NFKC').trim().replace(/ +/gu, ' ');
    if (normalized.length === 0 || normalized.length > maximumLength)
        fail();
    return normalized;
}
function validationFailed() {
    throw new ProductOptionError('VALIDATION_FAILED');
}
export function parseProductColorName(value) {
    const normalized = value.normalize('NFKC').trim().toLowerCase();
    if (!/^[a-z][a-z0-9-]{0,79}$/u.test(normalized)) {
        throw new ProductOptionError('PRODUCT_COLOR_NOT_FOUND');
    }
    return normalized;
}
export function parseProductSizeRequest(value) {
    if (typeof value !== 'object' || value === null || Array.isArray(value))
        sizeValidationFailed();
    const record = value;
    if (Object.keys(record).length !== 1 ||
        !('englishName' in record)) {
        sizeValidationFailed();
    }
    const englishName = normalizedRequiredString(record.englishName, 80, sizeValidationFailed);
    if (!ENGLISH_SIZE_NAME_PATTERN.test(englishName)) {
        sizeValidationFailed();
    }
    return { englishName: englishName.toLowerCase() };
}
function sizeValidationFailed() {
    throw new ProductOptionError('PRODUCT_SIZE_VALIDATION_FAILED');
}
export function parseProductSizeName(value) {
    const normalized = value.normalize('NFKC').trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(normalized) || normalized.length > 80) {
        throw new ProductOptionError('PRODUCT_SIZE_NOT_FOUND');
    }
    return normalized;
}
// نام برچسب را با قرارداد حروف کوچک انگلیسی و جداکننده زیرخط اعتبارسنجی می‌کند.
export function parseProductTagRequest(value) {
    if (typeof value !== 'object' || value === null || Array.isArray(value))
        tagValidationFailed();
    const record = value;
    if (Object.keys(record).length !== 1 || !('englishName' in record))
        tagValidationFailed();
    const englishName = normalizedRequiredString(record.englishName, 80, tagValidationFailed);
    if (!ENGLISH_TAG_NAME_PATTERN.test(englishName))
        tagValidationFailed();
    return { englishName };
}
function tagValidationFailed() {
    throw new ProductOptionError('PRODUCT_TAG_VALIDATION_FAILED');
}
export function parseProductTagName(value) {
    const normalized = value.normalize('NFKC').trim();
    if (!ENGLISH_TAG_NAME_PATTERN.test(normalized) || normalized.length > 80) {
        throw new ProductOptionError('PRODUCT_TAG_NOT_FOUND');
    }
    return normalized;
}
let PublicProductSizeOptionDto = (() => {
    let _member_decorators;
    let _member_initializers = [];
    let _member_extraInitializers = [];
    return class PublicProductSizeOptionDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _member_decorators = [ApiProperty({ minLength: 1, maxLength: 80, example: 'large' })];
            __esDecorate(null, null, _member_decorators, { kind: "field", name: 'english-size-name', static: false, private: false, access: { has: obj => 'english-size-name' in obj, get: obj => obj['english-size-name'], set: (obj, value) => { obj['english-size-name'] = value; } }, metadata: _metadata }, _member_initializers, _member_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        'english-size-name' = __runInitializers(this, _member_initializers, void 0);
        constructor() {
            __runInitializers(this, _member_extraInitializers);
        }
    };
})();
export { PublicProductSizeOptionDto };
let ProductTagOptionDto = (() => {
    let _member_decorators;
    let _member_initializers = [];
    let _member_extraInitializers = [];
    return class ProductTagOptionDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _member_decorators = [ApiProperty({ minLength: 1, maxLength: 80, pattern: ENGLISH_TAG_NAME_PATTERN.source, example: 'red_cap' })];
            __esDecorate(null, null, _member_decorators, { kind: "field", name: 'english-tag-name', static: false, private: false, access: { has: obj => 'english-tag-name' in obj, get: obj => obj['english-tag-name'], set: (obj, value) => { obj['english-tag-name'] = value; } }, metadata: _metadata }, _member_initializers, _member_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        'english-tag-name' = __runInitializers(this, _member_initializers, void 0);
        constructor() {
            __runInitializers(this, _member_extraInitializers);
        }
    };
})();
export { ProductTagOptionDto };
export const PRODUCT_STATUS_OPTIONS = [
    { status_persian_name: 'پیش‌نویس', status_english_name: ProductStatus.DRAFT },
    { status_persian_name: 'فعال', status_english_name: ProductStatus.ACTIVE },
    { status_persian_name: 'بایگانی‌شده', status_english_name: ProductStatus.ARCHIVED },
];
let ProductStatusOptionDto = (() => {
    let _status_persian_name_decorators;
    let _status_persian_name_initializers = [];
    let _status_persian_name_extraInitializers = [];
    let _status_english_name_decorators;
    let _status_english_name_initializers = [];
    let _status_english_name_extraInitializers = [];
    return class ProductStatusOptionDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _status_persian_name_decorators = [ApiProperty({ enum: PRODUCT_STATUS_OPTIONS.map((option) => option.status_persian_name) })];
            _status_english_name_decorators = [ApiProperty({ enum: ProductStatus })];
            __esDecorate(null, null, _status_persian_name_decorators, { kind: "field", name: "status_persian_name", static: false, private: false, access: { has: obj => "status_persian_name" in obj, get: obj => obj.status_persian_name, set: (obj, value) => { obj.status_persian_name = value; } }, metadata: _metadata }, _status_persian_name_initializers, _status_persian_name_extraInitializers);
            __esDecorate(null, null, _status_english_name_decorators, { kind: "field", name: "status_english_name", static: false, private: false, access: { has: obj => "status_english_name" in obj, get: obj => obj.status_english_name, set: (obj, value) => { obj.status_english_name = value; } }, metadata: _metadata }, _status_english_name_initializers, _status_english_name_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        status_persian_name = __runInitializers(this, _status_persian_name_initializers, void 0);
        status_english_name = (__runInitializers(this, _status_persian_name_extraInitializers), __runInitializers(this, _status_english_name_initializers, void 0));
        constructor() {
            __runInitializers(this, _status_english_name_extraInitializers);
        }
    };
})();
export { ProductStatusOptionDto };
