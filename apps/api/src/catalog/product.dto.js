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
import { validatePlainText } from '@e-commerce/plain-text-security';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductImageMediaType, ProductStatus } from '../generated/prisma/enums.js';
import { ProductError } from './product.errors.js';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const SKU_PATTERN = /^[A-Z0-9][A-Z0-9_-]{0,63}$/u;
const PRODUCT_TAG_PATTERN = /^[a-z]+(?:_[a-z]+)*$/u;
const PRODUCT_STATUSES = new Set(Object.values(ProductStatus));
const PRODUCT_AVAILABILITIES = new Set(['IN_STOCK', 'OUT_OF_STOCK']);
const MAX_DATABASE_INTEGER = 2_147_483_647;
const MAX_PRODUCT_FILTER_VALUES = 50;
const MAX_PRODUCT_SPECIFICATIONS = 30;
const MAX_MAIN_PRODUCT_SPECIFICATIONS = 3;
const MAX_SPECIFICATION_KEY_LENGTH = 20;
const MAX_SPECIFICATION_VALUE_LENGTH = 100;
const SPECIFICATION_TEXT_PATTERN = /^[\p{Script=Arabic}A-Za-z0-9\u06F0-\u06F9 _-]+$/u;
let ProductSpecificationDto = (() => {
    let _title_decorators;
    let _title_initializers = [];
    let _title_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    return class ProductSpecificationDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _title_decorators = [ApiProperty({
                    minLength: 1,
                    maxLength: MAX_SPECIFICATION_KEY_LENGTH,
                    pattern: SPECIFICATION_TEXT_PATTERN.source,
                    example: 'جنس',
                })];
            _description_decorators = [ApiProperty({
                    minLength: 1,
                    maxLength: MAX_SPECIFICATION_VALUE_LENGTH,
                    pattern: SPECIFICATION_TEXT_PATTERN.source,
                    example: 'کتان',
                })];
            __esDecorate(null, null, _title_decorators, { kind: "field", name: "title", static: false, private: false, access: { has: obj => "title" in obj, get: obj => obj.title, set: (obj, value) => { obj.title = value; } }, metadata: _metadata }, _title_initializers, _title_extraInitializers);
            __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        title = __runInitializers(this, _title_initializers, void 0);
        description = (__runInitializers(this, _title_extraInitializers), __runInitializers(this, _description_initializers, void 0));
        constructor() {
            __runInitializers(this, _description_extraInitializers);
        }
    };
})();
export { ProductSpecificationDto };
let VariantValuesRequestDto = (() => {
    let _size_decorators;
    let _size_initializers = [];
    let _size_extraInitializers = [];
    let _color_decorators;
    let _color_initializers = [];
    let _color_extraInitializers = [];
    let _isActive_decorators;
    let _isActive_initializers = [];
    let _isActive_extraInitializers = [];
    return class VariantValuesRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _size_decorators = [ApiProperty({ minLength: 1, maxLength: 80, example: 'medium' })];
            _color_decorators = [ApiProperty({ minLength: 1, maxLength: 80, example: 'yellow' })];
            _isActive_decorators = [ApiPropertyOptional({ default: true })];
            __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
            __esDecorate(null, null, _color_decorators, { kind: "field", name: "color", static: false, private: false, access: { has: obj => "color" in obj, get: obj => obj.color, set: (obj, value) => { obj.color = value; } }, metadata: _metadata }, _color_initializers, _color_extraInitializers);
            __esDecorate(null, null, _isActive_decorators, { kind: "field", name: "isActive", static: false, private: false, access: { has: obj => "isActive" in obj, get: obj => obj.isActive, set: (obj, value) => { obj.isActive = value; } }, metadata: _metadata }, _isActive_initializers, _isActive_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        size = __runInitializers(this, _size_initializers, void 0);
        color = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _color_initializers, void 0));
        isActive = (__runInitializers(this, _color_extraInitializers), __runInitializers(this, _isActive_initializers, void 0));
        constructor() {
            __runInitializers(this, _isActive_extraInitializers);
        }
    };
})();
let InitialVariantRequestDto = (() => {
    let _classSuper = VariantValuesRequestDto;
    let _onHandQuantity_decorators;
    let _onHandQuantity_initializers = [];
    let _onHandQuantity_extraInitializers = [];
    return class InitialVariantRequestDto extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _onHandQuantity_decorators = [ApiProperty({ minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            __esDecorate(null, null, _onHandQuantity_decorators, { kind: "field", name: "onHandQuantity", static: false, private: false, access: { has: obj => "onHandQuantity" in obj, get: obj => obj.onHandQuantity, set: (obj, value) => { obj.onHandQuantity = value; } }, metadata: _metadata }, _onHandQuantity_initializers, _onHandQuantity_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        onHandQuantity = __runInitializers(this, _onHandQuantity_initializers, void 0);
        constructor() {
            super(...arguments);
            __runInitializers(this, _onHandQuantity_extraInitializers);
        }
    };
})();
export { InitialVariantRequestDto };
let CreateVariantRequestDto = (() => {
    let _classSuper = VariantValuesRequestDto;
    let _onHandQuantity_decorators;
    let _onHandQuantity_initializers = [];
    let _onHandQuantity_extraInitializers = [];
    return class CreateVariantRequestDto extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _onHandQuantity_decorators = [ApiProperty({ minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            __esDecorate(null, null, _onHandQuantity_decorators, { kind: "field", name: "onHandQuantity", static: false, private: false, access: { has: obj => "onHandQuantity" in obj, get: obj => obj.onHandQuantity, set: (obj, value) => { obj.onHandQuantity = value; } }, metadata: _metadata }, _onHandQuantity_initializers, _onHandQuantity_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        onHandQuantity = __runInitializers(this, _onHandQuantity_initializers, void 0);
        constructor() {
            super(...arguments);
            __runInitializers(this, _onHandQuantity_extraInitializers);
        }
    };
})();
export { CreateVariantRequestDto };
let UpdateVariantRequestDto = (() => {
    let _sku_decorators;
    let _sku_initializers = [];
    let _sku_extraInitializers = [];
    let _size_decorators;
    let _size_initializers = [];
    let _size_extraInitializers = [];
    let _color_decorators;
    let _color_initializers = [];
    let _color_extraInitializers = [];
    let _isActive_decorators;
    let _isActive_initializers = [];
    let _isActive_extraInitializers = [];
    return class UpdateVariantRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _sku_decorators = [ApiPropertyOptional({ minLength: 1, maxLength: 64, pattern: SKU_PATTERN.source })];
            _size_decorators = [ApiPropertyOptional({ minLength: 1, maxLength: 80 })];
            _color_decorators = [ApiPropertyOptional({ minLength: 1, maxLength: 80 })];
            _isActive_decorators = [ApiPropertyOptional()];
            __esDecorate(null, null, _sku_decorators, { kind: "field", name: "sku", static: false, private: false, access: { has: obj => "sku" in obj, get: obj => obj.sku, set: (obj, value) => { obj.sku = value; } }, metadata: _metadata }, _sku_initializers, _sku_extraInitializers);
            __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
            __esDecorate(null, null, _color_decorators, { kind: "field", name: "color", static: false, private: false, access: { has: obj => "color" in obj, get: obj => obj.color, set: (obj, value) => { obj.color = value; } }, metadata: _metadata }, _color_initializers, _color_extraInitializers);
            __esDecorate(null, null, _isActive_decorators, { kind: "field", name: "isActive", static: false, private: false, access: { has: obj => "isActive" in obj, get: obj => obj.isActive, set: (obj, value) => { obj.isActive = value; } }, metadata: _metadata }, _isActive_initializers, _isActive_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        sku = __runInitializers(this, _sku_initializers, void 0);
        size = (__runInitializers(this, _sku_extraInitializers), __runInitializers(this, _size_initializers, void 0));
        color = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _color_initializers, void 0));
        isActive = (__runInitializers(this, _color_extraInitializers), __runInitializers(this, _isActive_initializers, void 0));
        constructor() {
            __runInitializers(this, _isActive_extraInitializers);
        }
    };
})();
export { UpdateVariantRequestDto };
let CreateProductRequestDto = (() => {
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    let _tag_decorators;
    let _tag_initializers = [];
    let _tag_extraInitializers = [];
    let _originalPriceRial_decorators;
    let _originalPriceRial_initializers = [];
    let _originalPriceRial_extraInitializers = [];
    let _discountPercent_decorators;
    let _discountPercent_initializers = [];
    let _discountPercent_extraInitializers = [];
    let _categoryId_decorators;
    let _categoryId_initializers = [];
    let _categoryId_extraInitializers = [];
    let _variants_decorators;
    let _variants_initializers = [];
    let _variants_extraInitializers = [];
    let _specifications_decorators;
    let _specifications_initializers = [];
    let _specifications_extraInitializers = [];
    let _mainSpecs_decorators;
    let _mainSpecs_initializers = [];
    let _mainSpecs_extraInitializers = [];
    return class CreateProductRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 200, example: 'پیراهن نخی' })];
            _description_decorators = [ApiPropertyOptional({ minLength: 1, maxLength: 200, nullable: true, default: null })];
            _tag_decorators = [ApiPropertyOptional({
                    minLength: 1,
                    maxLength: 80,
                    pattern: PRODUCT_TAG_PATTERN.source,
                    nullable: true,
                    default: null,
                    example: 'my_amazing',
                })];
            _originalPriceRial_decorators = [ApiProperty({ minimum: 10, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 10 })];
            _discountPercent_decorators = [ApiProperty({ minimum: 0, maximum: 100, example: 0 })];
            _categoryId_decorators = [ApiProperty({ format: 'uuid' })];
            _variants_decorators = [ApiProperty({ type: () => InitialVariantRequestDto, isArray: true, minItems: 1, maxItems: 9 })];
            _specifications_decorators = [ApiPropertyOptional({
                    type: () => ProductSpecificationDto,
                    isArray: true,
                    maxItems: MAX_PRODUCT_SPECIFICATIONS,
                    default: [],
                    example: [
                        { title: 'جنس پارچه', description: 'نخ پنبه' },
                        { title: 'نوع یقه', description: 'گرد' },
                    ],
                    description: 'جایگزین کامل مشخصات در ایجاد؛ کلیدها حداکثر ۲۰ نویسه و تابع الگوی مجاز متن هستند.',
                })];
            _mainSpecs_decorators = [ApiPropertyOptional({
                    type: () => ProductSpecificationDto,
                    isArray: true,
                    maxItems: MAX_MAIN_PRODUCT_SPECIFICATIONS,
                    default: [],
                    example: [{ title: 'جنس پارچه', description: 'نخ پنبه' }],
                    description: 'حداکثر سه مورد منتخب از specifications با همان مقدار normalized و الگوی مجاز متن.',
                })];
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
            __esDecorate(null, null, _tag_decorators, { kind: "field", name: "tag", static: false, private: false, access: { has: obj => "tag" in obj, get: obj => obj.tag, set: (obj, value) => { obj.tag = value; } }, metadata: _metadata }, _tag_initializers, _tag_extraInitializers);
            __esDecorate(null, null, _originalPriceRial_decorators, { kind: "field", name: "originalPriceRial", static: false, private: false, access: { has: obj => "originalPriceRial" in obj, get: obj => obj.originalPriceRial, set: (obj, value) => { obj.originalPriceRial = value; } }, metadata: _metadata }, _originalPriceRial_initializers, _originalPriceRial_extraInitializers);
            __esDecorate(null, null, _discountPercent_decorators, { kind: "field", name: "discountPercent", static: false, private: false, access: { has: obj => "discountPercent" in obj, get: obj => obj.discountPercent, set: (obj, value) => { obj.discountPercent = value; } }, metadata: _metadata }, _discountPercent_initializers, _discountPercent_extraInitializers);
            __esDecorate(null, null, _categoryId_decorators, { kind: "field", name: "categoryId", static: false, private: false, access: { has: obj => "categoryId" in obj, get: obj => obj.categoryId, set: (obj, value) => { obj.categoryId = value; } }, metadata: _metadata }, _categoryId_initializers, _categoryId_extraInitializers);
            __esDecorate(null, null, _variants_decorators, { kind: "field", name: "variants", static: false, private: false, access: { has: obj => "variants" in obj, get: obj => obj.variants, set: (obj, value) => { obj.variants = value; } }, metadata: _metadata }, _variants_initializers, _variants_extraInitializers);
            __esDecorate(null, null, _specifications_decorators, { kind: "field", name: "specifications", static: false, private: false, access: { has: obj => "specifications" in obj, get: obj => obj.specifications, set: (obj, value) => { obj.specifications = value; } }, metadata: _metadata }, _specifications_initializers, _specifications_extraInitializers);
            __esDecorate(null, null, _mainSpecs_decorators, { kind: "field", name: "mainSpecs", static: false, private: false, access: { has: obj => "mainSpecs" in obj, get: obj => obj.mainSpecs, set: (obj, value) => { obj.mainSpecs = value; } }, metadata: _metadata }, _mainSpecs_initializers, _mainSpecs_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        name = __runInitializers(this, _name_initializers, void 0);
        description = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _description_initializers, void 0));
        tag = (__runInitializers(this, _description_extraInitializers), __runInitializers(this, _tag_initializers, void 0));
        originalPriceRial = (__runInitializers(this, _tag_extraInitializers), __runInitializers(this, _originalPriceRial_initializers, void 0));
        discountPercent = (__runInitializers(this, _originalPriceRial_extraInitializers), __runInitializers(this, _discountPercent_initializers, void 0));
        categoryId = (__runInitializers(this, _discountPercent_extraInitializers), __runInitializers(this, _categoryId_initializers, void 0));
        variants = (__runInitializers(this, _categoryId_extraInitializers), __runInitializers(this, _variants_initializers, void 0));
        specifications = (__runInitializers(this, _variants_extraInitializers), __runInitializers(this, _specifications_initializers, void 0));
        mainSpecs = (__runInitializers(this, _specifications_extraInitializers), __runInitializers(this, _mainSpecs_initializers, void 0));
        constructor() {
            __runInitializers(this, _mainSpecs_extraInitializers);
        }
    };
})();
export { CreateProductRequestDto };
let UpdateProductRequestDto = (() => {
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    let _tag_decorators;
    let _tag_initializers = [];
    let _tag_extraInitializers = [];
    let _originalPriceRial_decorators;
    let _originalPriceRial_initializers = [];
    let _originalPriceRial_extraInitializers = [];
    let _discountPercent_decorators;
    let _discountPercent_initializers = [];
    let _discountPercent_extraInitializers = [];
    let _categoryId_decorators;
    let _categoryId_initializers = [];
    let _categoryId_extraInitializers = [];
    let _status_decorators;
    let _status_initializers = [];
    let _status_extraInitializers = [];
    let _specifications_decorators;
    let _specifications_initializers = [];
    let _specifications_extraInitializers = [];
    let _mainSpecs_decorators;
    let _mainSpecs_initializers = [];
    let _mainSpecs_extraInitializers = [];
    return class UpdateProductRequestDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _name_decorators = [ApiPropertyOptional({ minLength: 1, maxLength: 200 })];
            _description_decorators = [ApiPropertyOptional({ minLength: 1, maxLength: 200, nullable: true })];
            _tag_decorators = [ApiPropertyOptional({
                    minLength: 1,
                    maxLength: 80,
                    pattern: PRODUCT_TAG_PATTERN.source,
                    nullable: true,
                    example: 'my_amazing',
                })];
            _originalPriceRial_decorators = [ApiPropertyOptional({ minimum: 10, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 10 })];
            _discountPercent_decorators = [ApiPropertyOptional({ minimum: 0, maximum: 100 })];
            _categoryId_decorators = [ApiPropertyOptional({ format: 'uuid' })];
            _status_decorators = [ApiPropertyOptional({ enum: ProductStatus })];
            _specifications_decorators = [ApiPropertyOptional({
                    type: () => ProductSpecificationDto,
                    isArray: true,
                    maxItems: MAX_PRODUCT_SPECIFICATIONS,
                    example: [
                        { title: 'جنس پارچه', description: 'نخ پنبه' },
                        { title: 'نوع یقه', description: 'گرد' },
                    ],
                    description: 'در صورت ارسال، جایگزین کامل specifications است؛ اگر کلید اصلی فعلی حذف شود درخواست رد می‌شود مگر mainSpecs نیز ارسال شود.',
                })];
            _mainSpecs_decorators = [ApiPropertyOptional({
                    type: () => ProductSpecificationDto,
                    isArray: true,
                    maxItems: MAX_MAIN_PRODUCT_SPECIFICATIONS,
                    example: [{ title: 'جنس پارچه', description: 'نخ پنبه' }],
                    description: 'در صورت ارسال، جایگزین کامل mainSpecs و محدود به کلیدهای specifications است.',
                })];
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
            __esDecorate(null, null, _tag_decorators, { kind: "field", name: "tag", static: false, private: false, access: { has: obj => "tag" in obj, get: obj => obj.tag, set: (obj, value) => { obj.tag = value; } }, metadata: _metadata }, _tag_initializers, _tag_extraInitializers);
            __esDecorate(null, null, _originalPriceRial_decorators, { kind: "field", name: "originalPriceRial", static: false, private: false, access: { has: obj => "originalPriceRial" in obj, get: obj => obj.originalPriceRial, set: (obj, value) => { obj.originalPriceRial = value; } }, metadata: _metadata }, _originalPriceRial_initializers, _originalPriceRial_extraInitializers);
            __esDecorate(null, null, _discountPercent_decorators, { kind: "field", name: "discountPercent", static: false, private: false, access: { has: obj => "discountPercent" in obj, get: obj => obj.discountPercent, set: (obj, value) => { obj.discountPercent = value; } }, metadata: _metadata }, _discountPercent_initializers, _discountPercent_extraInitializers);
            __esDecorate(null, null, _categoryId_decorators, { kind: "field", name: "categoryId", static: false, private: false, access: { has: obj => "categoryId" in obj, get: obj => obj.categoryId, set: (obj, value) => { obj.categoryId = value; } }, metadata: _metadata }, _categoryId_initializers, _categoryId_extraInitializers);
            __esDecorate(null, null, _status_decorators, { kind: "field", name: "status", static: false, private: false, access: { has: obj => "status" in obj, get: obj => obj.status, set: (obj, value) => { obj.status = value; } }, metadata: _metadata }, _status_initializers, _status_extraInitializers);
            __esDecorate(null, null, _specifications_decorators, { kind: "field", name: "specifications", static: false, private: false, access: { has: obj => "specifications" in obj, get: obj => obj.specifications, set: (obj, value) => { obj.specifications = value; } }, metadata: _metadata }, _specifications_initializers, _specifications_extraInitializers);
            __esDecorate(null, null, _mainSpecs_decorators, { kind: "field", name: "mainSpecs", static: false, private: false, access: { has: obj => "mainSpecs" in obj, get: obj => obj.mainSpecs, set: (obj, value) => { obj.mainSpecs = value; } }, metadata: _metadata }, _mainSpecs_initializers, _mainSpecs_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        name = __runInitializers(this, _name_initializers, void 0);
        description = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _description_initializers, void 0));
        tag = (__runInitializers(this, _description_extraInitializers), __runInitializers(this, _tag_initializers, void 0));
        originalPriceRial = (__runInitializers(this, _tag_extraInitializers), __runInitializers(this, _originalPriceRial_initializers, void 0));
        discountPercent = (__runInitializers(this, _originalPriceRial_extraInitializers), __runInitializers(this, _discountPercent_initializers, void 0));
        categoryId = (__runInitializers(this, _discountPercent_extraInitializers), __runInitializers(this, _categoryId_initializers, void 0));
        status = (__runInitializers(this, _categoryId_extraInitializers), __runInitializers(this, _status_initializers, void 0));
        specifications = (__runInitializers(this, _status_extraInitializers), __runInitializers(this, _specifications_initializers, void 0));
        mainSpecs = (__runInitializers(this, _specifications_extraInitializers), __runInitializers(this, _mainSpecs_initializers, void 0));
        constructor() {
            __runInitializers(this, _mainSpecs_extraInitializers);
        }
    };
})();
export { UpdateProductRequestDto };
let ProductCategoryDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    return class ProductCategoryDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 120 })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        name = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        constructor() {
            __runInitializers(this, _name_extraInitializers);
        }
    };
})();
export { ProductCategoryDto };
let InventoryResponseDto = (() => {
    let _onHandQuantity_decorators;
    let _onHandQuantity_initializers = [];
    let _onHandQuantity_extraInitializers = [];
    let _version_decorators;
    let _version_initializers = [];
    let _version_extraInitializers = [];
    return class InventoryResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _onHandQuantity_decorators = [ApiProperty({ minimum: 0, maximum: MAX_DATABASE_INTEGER })];
            _version_decorators = [ApiProperty({ minimum: 1, maximum: MAX_DATABASE_INTEGER })];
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
export { InventoryResponseDto };
let ProductVariantResponseDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _productId_decorators;
    let _productId_initializers = [];
    let _productId_extraInitializers = [];
    let _sku_decorators;
    let _sku_initializers = [];
    let _sku_extraInitializers = [];
    let _size_decorators;
    let _size_initializers = [];
    let _size_extraInitializers = [];
    let _color_decorators;
    let _color_initializers = [];
    let _color_extraInitializers = [];
    let _isActive_decorators;
    let _isActive_initializers = [];
    let _isActive_extraInitializers = [];
    let _inventory_decorators;
    let _inventory_initializers = [];
    let _inventory_extraInitializers = [];
    let _image_decorators;
    let _image_initializers = [];
    let _image_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    return class ProductVariantResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _productId_decorators = [ApiProperty({ format: 'uuid' })];
            _sku_decorators = [ApiProperty({ minLength: 1, maxLength: 64, pattern: SKU_PATTERN.source })];
            _size_decorators = [ApiProperty({ minLength: 1, maxLength: 80, nullable: true })];
            _color_decorators = [ApiProperty({ minLength: 1, maxLength: 80, nullable: true })];
            _isActive_decorators = [ApiProperty()];
            _inventory_decorators = [ApiProperty({ type: () => InventoryResponseDto })];
            _image_decorators = [ApiProperty({ type: () => ProductImageMetadataDto, nullable: true })];
            _createdAt_decorators = [ApiProperty({ format: 'date-time' })];
            _updatedAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _productId_decorators, { kind: "field", name: "productId", static: false, private: false, access: { has: obj => "productId" in obj, get: obj => obj.productId, set: (obj, value) => { obj.productId = value; } }, metadata: _metadata }, _productId_initializers, _productId_extraInitializers);
            __esDecorate(null, null, _sku_decorators, { kind: "field", name: "sku", static: false, private: false, access: { has: obj => "sku" in obj, get: obj => obj.sku, set: (obj, value) => { obj.sku = value; } }, metadata: _metadata }, _sku_initializers, _sku_extraInitializers);
            __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
            __esDecorate(null, null, _color_decorators, { kind: "field", name: "color", static: false, private: false, access: { has: obj => "color" in obj, get: obj => obj.color, set: (obj, value) => { obj.color = value; } }, metadata: _metadata }, _color_initializers, _color_extraInitializers);
            __esDecorate(null, null, _isActive_decorators, { kind: "field", name: "isActive", static: false, private: false, access: { has: obj => "isActive" in obj, get: obj => obj.isActive, set: (obj, value) => { obj.isActive = value; } }, metadata: _metadata }, _isActive_initializers, _isActive_extraInitializers);
            __esDecorate(null, null, _inventory_decorators, { kind: "field", name: "inventory", static: false, private: false, access: { has: obj => "inventory" in obj, get: obj => obj.inventory, set: (obj, value) => { obj.inventory = value; } }, metadata: _metadata }, _inventory_initializers, _inventory_extraInitializers);
            __esDecorate(null, null, _image_decorators, { kind: "field", name: "image", static: false, private: false, access: { has: obj => "image" in obj, get: obj => obj.image, set: (obj, value) => { obj.image = value; } }, metadata: _metadata }, _image_initializers, _image_extraInitializers);
            __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
            __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        productId = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _productId_initializers, void 0));
        sku = (__runInitializers(this, _productId_extraInitializers), __runInitializers(this, _sku_initializers, void 0));
        size = (__runInitializers(this, _sku_extraInitializers), __runInitializers(this, _size_initializers, void 0));
        color = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _color_initializers, void 0));
        isActive = (__runInitializers(this, _color_extraInitializers), __runInitializers(this, _isActive_initializers, void 0));
        inventory = (__runInitializers(this, _isActive_extraInitializers), __runInitializers(this, _inventory_initializers, void 0));
        image = (__runInitializers(this, _inventory_extraInitializers), __runInitializers(this, _image_initializers, void 0));
        createdAt = (__runInitializers(this, _image_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
        updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
})();
export { ProductVariantResponseDto };
let ProductImageMetadataDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _variantId_decorators;
    let _variantId_initializers = [];
    let _variantId_extraInitializers = [];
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
    let _position_decorators;
    let _position_initializers = [];
    let _position_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    return class ProductImageMetadataDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _variantId_decorators = [ApiProperty({ format: 'uuid', nullable: true })];
            _mediaType_decorators = [ApiProperty({ enum: ProductImageMediaType })];
            _byteSize_decorators = [ApiProperty({ minimum: 1, maximum: 409_599 })];
            _width_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            _height_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            _position_decorators = [ApiProperty({ minimum: 0, maximum: 8 })];
            _createdAt_decorators = [ApiProperty({ format: 'date-time' })];
            _updatedAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _variantId_decorators, { kind: "field", name: "variantId", static: false, private: false, access: { has: obj => "variantId" in obj, get: obj => obj.variantId, set: (obj, value) => { obj.variantId = value; } }, metadata: _metadata }, _variantId_initializers, _variantId_extraInitializers);
            __esDecorate(null, null, _mediaType_decorators, { kind: "field", name: "mediaType", static: false, private: false, access: { has: obj => "mediaType" in obj, get: obj => obj.mediaType, set: (obj, value) => { obj.mediaType = value; } }, metadata: _metadata }, _mediaType_initializers, _mediaType_extraInitializers);
            __esDecorate(null, null, _byteSize_decorators, { kind: "field", name: "byteSize", static: false, private: false, access: { has: obj => "byteSize" in obj, get: obj => obj.byteSize, set: (obj, value) => { obj.byteSize = value; } }, metadata: _metadata }, _byteSize_initializers, _byteSize_extraInitializers);
            __esDecorate(null, null, _width_decorators, { kind: "field", name: "width", static: false, private: false, access: { has: obj => "width" in obj, get: obj => obj.width, set: (obj, value) => { obj.width = value; } }, metadata: _metadata }, _width_initializers, _width_extraInitializers);
            __esDecorate(null, null, _height_decorators, { kind: "field", name: "height", static: false, private: false, access: { has: obj => "height" in obj, get: obj => obj.height, set: (obj, value) => { obj.height = value; } }, metadata: _metadata }, _height_initializers, _height_extraInitializers);
            __esDecorate(null, null, _position_decorators, { kind: "field", name: "position", static: false, private: false, access: { has: obj => "position" in obj, get: obj => obj.position, set: (obj, value) => { obj.position = value; } }, metadata: _metadata }, _position_initializers, _position_extraInitializers);
            __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
            __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        variantId = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _variantId_initializers, void 0));
        mediaType = (__runInitializers(this, _variantId_extraInitializers), __runInitializers(this, _mediaType_initializers, void 0));
        byteSize = (__runInitializers(this, _mediaType_extraInitializers), __runInitializers(this, _byteSize_initializers, void 0));
        width = (__runInitializers(this, _byteSize_extraInitializers), __runInitializers(this, _width_initializers, void 0));
        height = (__runInitializers(this, _width_extraInitializers), __runInitializers(this, _height_initializers, void 0));
        position = (__runInitializers(this, _height_extraInitializers), __runInitializers(this, _position_initializers, void 0));
        createdAt = (__runInitializers(this, _position_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
        updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
})();
export { ProductImageMetadataDto };
// شکل یکسان امتیاز تجمیعی را برای قراردادهای عمومی و محافظت‌شده تعریف می‌کند.
let ProductRateDto = (() => {
    let _rateScore_decorators;
    let _rateScore_initializers = [];
    let _rateScore_extraInitializers = [];
    let _rateCount_decorators;
    let _rateCount_initializers = [];
    let _rateCount_extraInitializers = [];
    return class ProductRateDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _rateScore_decorators = [ApiProperty({
                    description: 'Average persisted customer rating rounded to one decimal; zero when unrated.',
                    minimum: 0,
                    maximum: 5,
                    example: 4.3,
                })];
            _rateCount_decorators = [ApiProperty({
                    description: 'Number of persisted customer ratings; zero when unrated.',
                    minimum: 0,
                    example: 12,
                })];
            __esDecorate(null, null, _rateScore_decorators, { kind: "field", name: "rateScore", static: false, private: false, access: { has: obj => "rateScore" in obj, get: obj => obj.rateScore, set: (obj, value) => { obj.rateScore = value; } }, metadata: _metadata }, _rateScore_initializers, _rateScore_extraInitializers);
            __esDecorate(null, null, _rateCount_decorators, { kind: "field", name: "rateCount", static: false, private: false, access: { has: obj => "rateCount" in obj, get: obj => obj.rateCount, set: (obj, value) => { obj.rateCount = value; } }, metadata: _metadata }, _rateCount_initializers, _rateCount_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        rateScore = __runInitializers(this, _rateScore_initializers, void 0);
        rateCount = (__runInitializers(this, _rateScore_extraInitializers), __runInitializers(this, _rateCount_initializers, void 0));
        constructor() {
            __runInitializers(this, _rateCount_extraInitializers);
        }
    };
})();
export { ProductRateDto };
let ProductSummaryDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    let _tag_decorators;
    let _tag_initializers = [];
    let _tag_extraInitializers = [];
    let _category_decorators;
    let _category_initializers = [];
    let _category_extraInitializers = [];
    let _status_decorators;
    let _status_initializers = [];
    let _status_extraInitializers = [];
    let _variantCount_decorators;
    let _variantCount_initializers = [];
    let _variantCount_extraInitializers = [];
    let _activeVariantCount_decorators;
    let _activeVariantCount_initializers = [];
    let _activeVariantCount_extraInitializers = [];
    let _sizes_decorators;
    let _sizes_initializers = [];
    let _sizes_extraInitializers = [];
    let _colors_decorators;
    let _colors_initializers = [];
    let _colors_extraInitializers = [];
    let _mainImage_decorators;
    let _mainImage_initializers = [];
    let _mainImage_extraInitializers = [];
    let _originalPriceRial_decorators;
    let _originalPriceRial_initializers = [];
    let _originalPriceRial_extraInitializers = [];
    let _finalPriceRial_decorators;
    let _finalPriceRial_initializers = [];
    let _finalPriceRial_extraInitializers = [];
    let _discountPercent_decorators;
    let _discountPercent_initializers = [];
    let _discountPercent_extraInitializers = [];
    let _currency_decorators;
    let _currency_initializers = [];
    let _currency_extraInitializers = [];
    let _totalOnHandQuantity_decorators;
    let _totalOnHandQuantity_initializers = [];
    let _totalOnHandQuantity_extraInitializers = [];
    let _rate_decorators;
    let _rate_initializers = [];
    let _rate_extraInitializers = [];
    let _mainSpecs_decorators;
    let _mainSpecs_initializers = [];
    let _mainSpecs_extraInitializers = [];
    let _specificationCount_decorators;
    let _specificationCount_initializers = [];
    let _specificationCount_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    return class ProductSummaryDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 200 })];
            _description_decorators = [ApiProperty({ minLength: 1, maxLength: 200, nullable: true })];
            _tag_decorators = [ApiProperty({ minLength: 1, maxLength: 80, pattern: PRODUCT_TAG_PATTERN.source, nullable: true })];
            _category_decorators = [ApiProperty({ type: () => ProductCategoryDto })];
            _status_decorators = [ApiProperty({ enum: ProductStatus })];
            _variantCount_decorators = [ApiProperty({ minimum: 1 })];
            _activeVariantCount_decorators = [ApiProperty({ minimum: 0 })];
            _sizes_decorators = [ApiProperty({ type: String, isArray: true, example: ['M', 'L'] })];
            _colors_decorators = [ApiProperty({ type: String, isArray: true, example: ['مشکی', 'سفید'] })];
            _mainImage_decorators = [ApiProperty({ type: () => ProductImageMetadataDto, nullable: true })];
            _originalPriceRial_decorators = [ApiProperty({ minimum: 10, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 10 })];
            _finalPriceRial_decorators = [ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _discountPercent_decorators = [ApiProperty({ minimum: 0, maximum: 100 })];
            _currency_decorators = [ApiProperty({ enum: ['IRR'], example: 'IRR' })];
            _totalOnHandQuantity_decorators = [ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _rate_decorators = [ApiProperty({ type: () => ProductRateDto, example: { rateScore: 4.3, rateCount: 12 } })];
            _mainSpecs_decorators = [ApiProperty({
                    type: () => ProductSpecificationDto,
                    isArray: true,
                    maxItems: MAX_MAIN_PRODUCT_SPECIFICATIONS,
                    example: [{ title: 'جنس پارچه', description: 'نخ پنبه' }],
                })];
            _specificationCount_decorators = [ApiProperty({ minimum: 0, maximum: MAX_PRODUCT_SPECIFICATIONS })];
            _createdAt_decorators = [ApiProperty({ format: 'date-time' })];
            _updatedAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
            __esDecorate(null, null, _tag_decorators, { kind: "field", name: "tag", static: false, private: false, access: { has: obj => "tag" in obj, get: obj => obj.tag, set: (obj, value) => { obj.tag = value; } }, metadata: _metadata }, _tag_initializers, _tag_extraInitializers);
            __esDecorate(null, null, _category_decorators, { kind: "field", name: "category", static: false, private: false, access: { has: obj => "category" in obj, get: obj => obj.category, set: (obj, value) => { obj.category = value; } }, metadata: _metadata }, _category_initializers, _category_extraInitializers);
            __esDecorate(null, null, _status_decorators, { kind: "field", name: "status", static: false, private: false, access: { has: obj => "status" in obj, get: obj => obj.status, set: (obj, value) => { obj.status = value; } }, metadata: _metadata }, _status_initializers, _status_extraInitializers);
            __esDecorate(null, null, _variantCount_decorators, { kind: "field", name: "variantCount", static: false, private: false, access: { has: obj => "variantCount" in obj, get: obj => obj.variantCount, set: (obj, value) => { obj.variantCount = value; } }, metadata: _metadata }, _variantCount_initializers, _variantCount_extraInitializers);
            __esDecorate(null, null, _activeVariantCount_decorators, { kind: "field", name: "activeVariantCount", static: false, private: false, access: { has: obj => "activeVariantCount" in obj, get: obj => obj.activeVariantCount, set: (obj, value) => { obj.activeVariantCount = value; } }, metadata: _metadata }, _activeVariantCount_initializers, _activeVariantCount_extraInitializers);
            __esDecorate(null, null, _sizes_decorators, { kind: "field", name: "sizes", static: false, private: false, access: { has: obj => "sizes" in obj, get: obj => obj.sizes, set: (obj, value) => { obj.sizes = value; } }, metadata: _metadata }, _sizes_initializers, _sizes_extraInitializers);
            __esDecorate(null, null, _colors_decorators, { kind: "field", name: "colors", static: false, private: false, access: { has: obj => "colors" in obj, get: obj => obj.colors, set: (obj, value) => { obj.colors = value; } }, metadata: _metadata }, _colors_initializers, _colors_extraInitializers);
            __esDecorate(null, null, _mainImage_decorators, { kind: "field", name: "mainImage", static: false, private: false, access: { has: obj => "mainImage" in obj, get: obj => obj.mainImage, set: (obj, value) => { obj.mainImage = value; } }, metadata: _metadata }, _mainImage_initializers, _mainImage_extraInitializers);
            __esDecorate(null, null, _originalPriceRial_decorators, { kind: "field", name: "originalPriceRial", static: false, private: false, access: { has: obj => "originalPriceRial" in obj, get: obj => obj.originalPriceRial, set: (obj, value) => { obj.originalPriceRial = value; } }, metadata: _metadata }, _originalPriceRial_initializers, _originalPriceRial_extraInitializers);
            __esDecorate(null, null, _finalPriceRial_decorators, { kind: "field", name: "finalPriceRial", static: false, private: false, access: { has: obj => "finalPriceRial" in obj, get: obj => obj.finalPriceRial, set: (obj, value) => { obj.finalPriceRial = value; } }, metadata: _metadata }, _finalPriceRial_initializers, _finalPriceRial_extraInitializers);
            __esDecorate(null, null, _discountPercent_decorators, { kind: "field", name: "discountPercent", static: false, private: false, access: { has: obj => "discountPercent" in obj, get: obj => obj.discountPercent, set: (obj, value) => { obj.discountPercent = value; } }, metadata: _metadata }, _discountPercent_initializers, _discountPercent_extraInitializers);
            __esDecorate(null, null, _currency_decorators, { kind: "field", name: "currency", static: false, private: false, access: { has: obj => "currency" in obj, get: obj => obj.currency, set: (obj, value) => { obj.currency = value; } }, metadata: _metadata }, _currency_initializers, _currency_extraInitializers);
            __esDecorate(null, null, _totalOnHandQuantity_decorators, { kind: "field", name: "totalOnHandQuantity", static: false, private: false, access: { has: obj => "totalOnHandQuantity" in obj, get: obj => obj.totalOnHandQuantity, set: (obj, value) => { obj.totalOnHandQuantity = value; } }, metadata: _metadata }, _totalOnHandQuantity_initializers, _totalOnHandQuantity_extraInitializers);
            __esDecorate(null, null, _rate_decorators, { kind: "field", name: "rate", static: false, private: false, access: { has: obj => "rate" in obj, get: obj => obj.rate, set: (obj, value) => { obj.rate = value; } }, metadata: _metadata }, _rate_initializers, _rate_extraInitializers);
            __esDecorate(null, null, _mainSpecs_decorators, { kind: "field", name: "mainSpecs", static: false, private: false, access: { has: obj => "mainSpecs" in obj, get: obj => obj.mainSpecs, set: (obj, value) => { obj.mainSpecs = value; } }, metadata: _metadata }, _mainSpecs_initializers, _mainSpecs_extraInitializers);
            __esDecorate(null, null, _specificationCount_decorators, { kind: "field", name: "specificationCount", static: false, private: false, access: { has: obj => "specificationCount" in obj, get: obj => obj.specificationCount, set: (obj, value) => { obj.specificationCount = value; } }, metadata: _metadata }, _specificationCount_initializers, _specificationCount_extraInitializers);
            __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
            __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        name = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        description = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _description_initializers, void 0));
        tag = (__runInitializers(this, _description_extraInitializers), __runInitializers(this, _tag_initializers, void 0));
        category = (__runInitializers(this, _tag_extraInitializers), __runInitializers(this, _category_initializers, void 0));
        status = (__runInitializers(this, _category_extraInitializers), __runInitializers(this, _status_initializers, void 0));
        variantCount = (__runInitializers(this, _status_extraInitializers), __runInitializers(this, _variantCount_initializers, void 0));
        activeVariantCount = (__runInitializers(this, _variantCount_extraInitializers), __runInitializers(this, _activeVariantCount_initializers, void 0));
        sizes = (__runInitializers(this, _activeVariantCount_extraInitializers), __runInitializers(this, _sizes_initializers, void 0));
        colors = (__runInitializers(this, _sizes_extraInitializers), __runInitializers(this, _colors_initializers, void 0));
        mainImage = (__runInitializers(this, _colors_extraInitializers), __runInitializers(this, _mainImage_initializers, void 0));
        originalPriceRial = (__runInitializers(this, _mainImage_extraInitializers), __runInitializers(this, _originalPriceRial_initializers, void 0));
        finalPriceRial = (__runInitializers(this, _originalPriceRial_extraInitializers), __runInitializers(this, _finalPriceRial_initializers, void 0));
        discountPercent = (__runInitializers(this, _finalPriceRial_extraInitializers), __runInitializers(this, _discountPercent_initializers, void 0));
        currency = (__runInitializers(this, _discountPercent_extraInitializers), __runInitializers(this, _currency_initializers, void 0));
        totalOnHandQuantity = (__runInitializers(this, _currency_extraInitializers), __runInitializers(this, _totalOnHandQuantity_initializers, void 0));
        rate = (__runInitializers(this, _totalOnHandQuantity_extraInitializers), __runInitializers(this, _rate_initializers, void 0));
        mainSpecs = (__runInitializers(this, _rate_extraInitializers), __runInitializers(this, _mainSpecs_initializers, void 0));
        specificationCount = (__runInitializers(this, _mainSpecs_extraInitializers), __runInitializers(this, _specificationCount_initializers, void 0));
        createdAt = (__runInitializers(this, _specificationCount_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
        updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
})();
export { ProductSummaryDto };
let ProductDetailDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    let _tag_decorators;
    let _tag_initializers = [];
    let _tag_extraInitializers = [];
    let _originalPriceRial_decorators;
    let _originalPriceRial_initializers = [];
    let _originalPriceRial_extraInitializers = [];
    let _finalPriceRial_decorators;
    let _finalPriceRial_initializers = [];
    let _finalPriceRial_extraInitializers = [];
    let _discountPercent_decorators;
    let _discountPercent_initializers = [];
    let _discountPercent_extraInitializers = [];
    let _currency_decorators;
    let _currency_initializers = [];
    let _currency_extraInitializers = [];
    let _category_decorators;
    let _category_initializers = [];
    let _category_extraInitializers = [];
    let _status_decorators;
    let _status_initializers = [];
    let _status_extraInitializers = [];
    let _rate_decorators;
    let _rate_initializers = [];
    let _rate_extraInitializers = [];
    let _imageVersion_decorators;
    let _imageVersion_initializers = [];
    let _imageVersion_extraInitializers = [];
    let _specifications_decorators;
    let _specifications_initializers = [];
    let _specifications_extraInitializers = [];
    let _mainSpecs_decorators;
    let _mainSpecs_initializers = [];
    let _mainSpecs_extraInitializers = [];
    let _variants_decorators;
    let _variants_initializers = [];
    let _variants_extraInitializers = [];
    let _images_decorators;
    let _images_initializers = [];
    let _images_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    return class ProductDetailDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 200 })];
            _description_decorators = [ApiProperty({ minLength: 1, maxLength: 200, nullable: true })];
            _tag_decorators = [ApiProperty({ minLength: 1, maxLength: 80, pattern: PRODUCT_TAG_PATTERN.source, nullable: true })];
            _originalPriceRial_decorators = [ApiProperty({ minimum: 10, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 10 })];
            _finalPriceRial_decorators = [ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _discountPercent_decorators = [ApiProperty({ minimum: 0, maximum: 100 })];
            _currency_decorators = [ApiProperty({ enum: ['IRR'], example: 'IRR' })];
            _category_decorators = [ApiProperty({ type: () => ProductCategoryDto })];
            _status_decorators = [ApiProperty({ enum: ProductStatus })];
            _rate_decorators = [ApiProperty({ type: () => ProductRateDto, example: { rateScore: 4.3, rateCount: 12 } })];
            _imageVersion_decorators = [ApiProperty({ minimum: 1, maximum: MAX_DATABASE_INTEGER })];
            _specifications_decorators = [ApiProperty({
                    type: () => ProductSpecificationDto,
                    isArray: true,
                    maxItems: MAX_PRODUCT_SPECIFICATIONS,
                    example: [
                        { title: 'جنس پارچه', description: 'نخ پنبه' },
                        { title: 'نوع یقه', description: 'گرد' },
                    ],
                })];
            _mainSpecs_decorators = [ApiProperty({
                    type: () => ProductSpecificationDto,
                    isArray: true,
                    maxItems: MAX_MAIN_PRODUCT_SPECIFICATIONS,
                    example: [{ title: 'جنس پارچه', description: 'نخ پنبه' }],
                })];
            _variants_decorators = [ApiProperty({ type: () => ProductVariantResponseDto, isArray: true })];
            _images_decorators = [ApiProperty({ type: () => ProductImageMetadataDto, isArray: true })];
            _createdAt_decorators = [ApiProperty({ format: 'date-time' })];
            _updatedAt_decorators = [ApiProperty({ format: 'date-time' })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
            __esDecorate(null, null, _tag_decorators, { kind: "field", name: "tag", static: false, private: false, access: { has: obj => "tag" in obj, get: obj => obj.tag, set: (obj, value) => { obj.tag = value; } }, metadata: _metadata }, _tag_initializers, _tag_extraInitializers);
            __esDecorate(null, null, _originalPriceRial_decorators, { kind: "field", name: "originalPriceRial", static: false, private: false, access: { has: obj => "originalPriceRial" in obj, get: obj => obj.originalPriceRial, set: (obj, value) => { obj.originalPriceRial = value; } }, metadata: _metadata }, _originalPriceRial_initializers, _originalPriceRial_extraInitializers);
            __esDecorate(null, null, _finalPriceRial_decorators, { kind: "field", name: "finalPriceRial", static: false, private: false, access: { has: obj => "finalPriceRial" in obj, get: obj => obj.finalPriceRial, set: (obj, value) => { obj.finalPriceRial = value; } }, metadata: _metadata }, _finalPriceRial_initializers, _finalPriceRial_extraInitializers);
            __esDecorate(null, null, _discountPercent_decorators, { kind: "field", name: "discountPercent", static: false, private: false, access: { has: obj => "discountPercent" in obj, get: obj => obj.discountPercent, set: (obj, value) => { obj.discountPercent = value; } }, metadata: _metadata }, _discountPercent_initializers, _discountPercent_extraInitializers);
            __esDecorate(null, null, _currency_decorators, { kind: "field", name: "currency", static: false, private: false, access: { has: obj => "currency" in obj, get: obj => obj.currency, set: (obj, value) => { obj.currency = value; } }, metadata: _metadata }, _currency_initializers, _currency_extraInitializers);
            __esDecorate(null, null, _category_decorators, { kind: "field", name: "category", static: false, private: false, access: { has: obj => "category" in obj, get: obj => obj.category, set: (obj, value) => { obj.category = value; } }, metadata: _metadata }, _category_initializers, _category_extraInitializers);
            __esDecorate(null, null, _status_decorators, { kind: "field", name: "status", static: false, private: false, access: { has: obj => "status" in obj, get: obj => obj.status, set: (obj, value) => { obj.status = value; } }, metadata: _metadata }, _status_initializers, _status_extraInitializers);
            __esDecorate(null, null, _rate_decorators, { kind: "field", name: "rate", static: false, private: false, access: { has: obj => "rate" in obj, get: obj => obj.rate, set: (obj, value) => { obj.rate = value; } }, metadata: _metadata }, _rate_initializers, _rate_extraInitializers);
            __esDecorate(null, null, _imageVersion_decorators, { kind: "field", name: "imageVersion", static: false, private: false, access: { has: obj => "imageVersion" in obj, get: obj => obj.imageVersion, set: (obj, value) => { obj.imageVersion = value; } }, metadata: _metadata }, _imageVersion_initializers, _imageVersion_extraInitializers);
            __esDecorate(null, null, _specifications_decorators, { kind: "field", name: "specifications", static: false, private: false, access: { has: obj => "specifications" in obj, get: obj => obj.specifications, set: (obj, value) => { obj.specifications = value; } }, metadata: _metadata }, _specifications_initializers, _specifications_extraInitializers);
            __esDecorate(null, null, _mainSpecs_decorators, { kind: "field", name: "mainSpecs", static: false, private: false, access: { has: obj => "mainSpecs" in obj, get: obj => obj.mainSpecs, set: (obj, value) => { obj.mainSpecs = value; } }, metadata: _metadata }, _mainSpecs_initializers, _mainSpecs_extraInitializers);
            __esDecorate(null, null, _variants_decorators, { kind: "field", name: "variants", static: false, private: false, access: { has: obj => "variants" in obj, get: obj => obj.variants, set: (obj, value) => { obj.variants = value; } }, metadata: _metadata }, _variants_initializers, _variants_extraInitializers);
            __esDecorate(null, null, _images_decorators, { kind: "field", name: "images", static: false, private: false, access: { has: obj => "images" in obj, get: obj => obj.images, set: (obj, value) => { obj.images = value; } }, metadata: _metadata }, _images_initializers, _images_extraInitializers);
            __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
            __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        name = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        description = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _description_initializers, void 0));
        tag = (__runInitializers(this, _description_extraInitializers), __runInitializers(this, _tag_initializers, void 0));
        originalPriceRial = (__runInitializers(this, _tag_extraInitializers), __runInitializers(this, _originalPriceRial_initializers, void 0));
        finalPriceRial = (__runInitializers(this, _originalPriceRial_extraInitializers), __runInitializers(this, _finalPriceRial_initializers, void 0));
        discountPercent = (__runInitializers(this, _finalPriceRial_extraInitializers), __runInitializers(this, _discountPercent_initializers, void 0));
        currency = (__runInitializers(this, _discountPercent_extraInitializers), __runInitializers(this, _currency_initializers, void 0));
        category = (__runInitializers(this, _currency_extraInitializers), __runInitializers(this, _category_initializers, void 0));
        status = (__runInitializers(this, _category_extraInitializers), __runInitializers(this, _status_initializers, void 0));
        rate = (__runInitializers(this, _status_extraInitializers), __runInitializers(this, _rate_initializers, void 0));
        imageVersion = (__runInitializers(this, _rate_extraInitializers), __runInitializers(this, _imageVersion_initializers, void 0));
        specifications = (__runInitializers(this, _imageVersion_extraInitializers), __runInitializers(this, _specifications_initializers, void 0));
        mainSpecs = (__runInitializers(this, _specifications_extraInitializers), __runInitializers(this, _mainSpecs_initializers, void 0));
        variants = (__runInitializers(this, _mainSpecs_extraInitializers), __runInitializers(this, _variants_initializers, void 0));
        images = (__runInitializers(this, _variants_extraInitializers), __runInitializers(this, _images_initializers, void 0));
        createdAt = (__runInitializers(this, _images_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
        updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
        constructor() {
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
})();
export { ProductDetailDto };
let ProductListResponseDto = (() => {
    let _items_decorators;
    let _items_initializers = [];
    let _items_extraInitializers = [];
    let _page_decorators;
    let _page_initializers = [];
    let _page_extraInitializers = [];
    let _pageSize_decorators;
    let _pageSize_initializers = [];
    let _pageSize_extraInitializers = [];
    let _totalItems_decorators;
    let _totalItems_initializers = [];
    let _totalItems_extraInitializers = [];
    let _totalPages_decorators;
    let _totalPages_initializers = [];
    let _totalPages_extraInitializers = [];
    return class ProductListResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _items_decorators = [ApiProperty({ type: () => ProductSummaryDto, isArray: true })];
            _page_decorators = [ApiProperty({ minimum: 1 })];
            _pageSize_decorators = [ApiProperty({ minimum: 1, maximum: 100 })];
            _totalItems_decorators = [ApiProperty({ minimum: 0 })];
            _totalPages_decorators = [ApiProperty({ minimum: 0 })];
            __esDecorate(null, null, _items_decorators, { kind: "field", name: "items", static: false, private: false, access: { has: obj => "items" in obj, get: obj => obj.items, set: (obj, value) => { obj.items = value; } }, metadata: _metadata }, _items_initializers, _items_extraInitializers);
            __esDecorate(null, null, _page_decorators, { kind: "field", name: "page", static: false, private: false, access: { has: obj => "page" in obj, get: obj => obj.page, set: (obj, value) => { obj.page = value; } }, metadata: _metadata }, _page_initializers, _page_extraInitializers);
            __esDecorate(null, null, _pageSize_decorators, { kind: "field", name: "pageSize", static: false, private: false, access: { has: obj => "pageSize" in obj, get: obj => obj.pageSize, set: (obj, value) => { obj.pageSize = value; } }, metadata: _metadata }, _pageSize_initializers, _pageSize_extraInitializers);
            __esDecorate(null, null, _totalItems_decorators, { kind: "field", name: "totalItems", static: false, private: false, access: { has: obj => "totalItems" in obj, get: obj => obj.totalItems, set: (obj, value) => { obj.totalItems = value; } }, metadata: _metadata }, _totalItems_initializers, _totalItems_extraInitializers);
            __esDecorate(null, null, _totalPages_decorators, { kind: "field", name: "totalPages", static: false, private: false, access: { has: obj => "totalPages" in obj, get: obj => obj.totalPages, set: (obj, value) => { obj.totalPages = value; } }, metadata: _metadata }, _totalPages_initializers, _totalPages_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        items = __runInitializers(this, _items_initializers, void 0);
        page = (__runInitializers(this, _items_extraInitializers), __runInitializers(this, _page_initializers, void 0));
        pageSize = (__runInitializers(this, _page_extraInitializers), __runInitializers(this, _pageSize_initializers, void 0));
        totalItems = (__runInitializers(this, _pageSize_extraInitializers), __runInitializers(this, _totalItems_initializers, void 0));
        totalPages = (__runInitializers(this, _totalItems_extraInitializers), __runInitializers(this, _totalPages_initializers, void 0));
        constructor() {
            __runInitializers(this, _totalPages_extraInitializers);
        }
    };
})();
export { ProductListResponseDto };
function isRecord(value) {
    return value !== null && !Array.isArray(value) && typeof value === 'object';
}
function hasOnlyKeys(record, allowed) {
    return Object.keys(record).every((key) => allowed.includes(key));
}
function fail(details = []) {
    throw new ProductError('VALIDATION_FAILED', details);
}
// متن کلید و مقدار مشخصات را با مرز امنیتی مشترک و سقف دامنه normalize می‌کند.
function normalizeSpecificationText(value, field, maximum) {
    if (typeof value !== 'string')
        fail([field]);
    const result = validatePlainText(value);
    if (!result.valid ||
        Array.from(result.value).length < 1 ||
        Array.from(result.value).length > maximum ||
        !SPECIFICATION_TEXT_PATTERN.test(result.value)) {
        fail([field]);
    }
    return result.value;
}
// آرایهٔ آیتم‌های قرارداد را با رد فیلدهای ناشناخته به object داخلی normalized تبدیل می‌کند.
function parseSpecificationItems(value, field, maximumEntries) {
    if (!Array.isArray(value) || value.length > maximumEntries)
        fail([field]);
    const comparisonKeys = new Set();
    const normalized = {};
    for (const item of value) {
        if (!isRecord(item) || Object.keys(item).length !== 2)
            fail([field]);
        const key = normalizeSpecificationText(item.title, field, MAX_SPECIFICATION_KEY_LENGTH);
        const comparison = key.toUpperCase().toLowerCase();
        if (comparisonKeys.has(comparison))
            fail([field]);
        comparisonKeys.add(comparison);
        normalized[key] = normalizeSpecificationText(item.description, field, MAX_SPECIFICATION_VALUE_LENGTH);
    }
    return normalized;
}
export function productSpecificationsToDto(specifications) {
    return Object.entries(specifications).map(([title, description]) => ({ title, description }));
}
// کلید و مقدار مشخصات اصلی را به نسخه canonical موجود در specifications متصل می‌کند.
export function resolveMainSpecifications(specifications, mainSpecs) {
    const available = new Map(Object.entries(specifications).map(([key, value]) => [
        key.toUpperCase().toLowerCase(),
        { key, value },
    ]));
    const resolved = {};
    for (const [requestedKey, requestedValue] of Object.entries(mainSpecs)) {
        const specification = available.get(requestedKey.toUpperCase().toLowerCase());
        if (specification === undefined || specification.value !== requestedValue)
            fail(['mainSpecs']);
        resolved[specification.key] = specification.value;
    }
    return resolved;
}
export function parseCatalogUuid(value, field) {
    if (typeof value !== 'string' || !UUID_PATTERN.test(value))
        fail([field]);
    return value;
}
function containsDisallowedControl(value, allowMultiline) {
    return Array.from(value).some((character) => {
        const point = character.codePointAt(0);
        if (point === undefined)
            return true;
        if (allowMultiline && (point === 9 || point === 10))
            return false;
        return point < 32 || (point >= 127 && point <= 159);
    });
}
export function normalizeSingleLine(value, field, maximum) {
    if (typeof value !== 'string')
        fail([field]);
    const normalized = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
    const length = Array.from(normalized).length;
    if (length < 1 || length > maximum || containsDisallowedControl(normalized, false))
        fail([field]);
    return normalized;
}
function comparisonKey(value, field, maximum) {
    const key = value.toUpperCase().toLowerCase();
    if (Array.from(key).length > maximum)
        fail([field]);
    return key;
}
function normalizeDescription(value) {
    if (value === null)
        return null;
    if (typeof value !== 'string')
        fail(['description']);
    const description = value.normalize('NFKC').replace(/\r\n?/gu, '\n').trim();
    const length = Array.from(description).length;
    if (length < 1 ||
        length > 200 ||
        containsDisallowedControl(description, true) ||
        /[<>]/u.test(description)) {
        fail(['description']);
    }
    return description;
}
function normalizeProductTag(value) {
    if (value === null)
        return null;
    if (typeof value !== 'string')
        fail(['tag']);
    const tag = value.normalize('NFKC').trim().toLowerCase();
    if (!PRODUCT_TAG_PATTERN.test(tag) || tag.length > 80)
        fail(['tag']);
    return tag;
}
function parseSku(value) {
    if (typeof value !== 'string')
        fail(['sku']);
    const sku = value.normalize('NFKC').trim().toUpperCase();
    if (!SKU_PATTERN.test(sku))
        fail(['sku']);
    return sku;
}
function parsePrice(value, field = 'originalPriceRial') {
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0 || value % 10 !== 0) {
        fail([field]);
    }
    return BigInt(value);
}
function parseDiscountPercent(value) {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 100) {
        fail(['discountPercent']);
    }
    return value;
}
function parseQuantity(value) {
    if (typeof value !== 'number' ||
        !Number.isInteger(value) ||
        value < 0 ||
        value > MAX_DATABASE_INTEGER) {
        fail(['onHandQuantity']);
    }
    return value;
}
function parseBoolean(value, field) {
    if (typeof value !== 'boolean')
        fail([field]);
    return value;
}
function parseNullableOption(value, field) {
    if (value === null)
        return { value: null, key: null };
    const normalized = normalizeSingleLine(value, field, 80);
    return { value: normalized, key: comparisonKey(normalized, field, 160) };
}
function parseRequiredOption(value, field) {
    if (value === null || value === undefined)
        fail([field]);
    const normalized = normalizeSingleLine(value, field, 80);
    return { value: normalized, key: comparisonKey(normalized, field, 160) };
}
function parseVariantValues(record) {
    if (!('size' in record) || !('color' in record))
        fail(['size', 'color']);
    const size = parseRequiredOption(record.size, 'size');
    const color = parseRequiredOption(record.color, 'color');
    return {
        size: size.value,
        sizeKey: size.key,
        color: color.value,
        colorKey: color.key,
        isActive: 'isActive' in record ? parseBoolean(record.isActive, 'isActive') : true,
        onHandQuantity: 'onHandQuantity' in record ? parseQuantity(record.onHandQuantity) : 0,
    };
}
function parseInitialVariant(record) {
    if (!hasOnlyKeys(record, ['size', 'color', 'isActive', 'onHandQuantity']) ||
        !('onHandQuantity' in record)) {
        fail(['onHandQuantity']);
    }
    const parsed = parseVariantValues(record);
    if (parsed.onHandQuantity === 0)
        fail(['onHandQuantity']);
    return parsed;
}
export function parseCreateProductRequest(body) {
    if (!isRecord(body) ||
        !hasOnlyKeys(body, [
            'name',
            'description',
            'tag',
            'originalPriceRial',
            'discountPercent',
            'categoryId',
            'variants',
            'specifications',
            'mainSpecs',
        ]) ||
        !('name' in body) ||
        !('originalPriceRial' in body) ||
        !('discountPercent' in body) ||
        !('categoryId' in body) ||
        !Array.isArray(body.variants) ||
        body.variants.length === 0 ||
        body.variants.length > 9) {
        fail();
    }
    const variants = body.variants.map((variant) => {
        if (!isRecord(variant))
            fail(['variants']);
        return parseInitialVariant(variant);
    });
    const specifications = 'specifications' in body
        ? parseSpecificationItems(body.specifications, 'specifications', MAX_PRODUCT_SPECIFICATIONS)
        : {};
    const mainSpecs = 'mainSpecs' in body
        ? resolveMainSpecifications(specifications, parseSpecificationItems(body.mainSpecs, 'mainSpecs', MAX_MAIN_PRODUCT_SPECIFICATIONS))
        : {};
    return {
        name: normalizeSingleLine(body.name, 'name', 200),
        description: 'description' in body ? normalizeDescription(body.description) : null,
        tag: 'tag' in body ? normalizeProductTag(body.tag) : null,
        originalPriceRial: parsePrice(body.originalPriceRial),
        discountPercent: parseDiscountPercent(body.discountPercent),
        categoryId: parseCatalogUuid(body.categoryId, 'categoryId'),
        variants,
        specifications,
        mainSpecs,
    };
}
export function parseCreateVariantRequest(body) {
    if (!isRecord(body))
        fail();
    return parseInitialVariant(body);
}
export function parseUpdateProductRequest(body) {
    if (!isRecord(body) ||
        !hasOnlyKeys(body, [
            'name',
            'description',
            'tag',
            'originalPriceRial',
            'discountPercent',
            'categoryId',
            'status',
            'specifications',
            'mainSpecs',
        ]) ||
        Object.keys(body).length === 0) {
        fail();
    }
    let status;
    if ('status' in body) {
        if (typeof body.status !== 'string' || !PRODUCT_STATUSES.has(body.status))
            fail(['status']);
        status = body.status;
    }
    const specifications = 'specifications' in body
        ? parseSpecificationItems(body.specifications, 'specifications', MAX_PRODUCT_SPECIFICATIONS)
        : undefined;
    const mainSpecs = 'mainSpecs' in body
        ? parseSpecificationItems(body.mainSpecs, 'mainSpecs', MAX_MAIN_PRODUCT_SPECIFICATIONS)
        : undefined;
    return {
        ...('name' in body ? { name: normalizeSingleLine(body.name, 'name', 200) } : {}),
        ...('description' in body ? { description: normalizeDescription(body.description) } : {}),
        ...('tag' in body ? { tag: normalizeProductTag(body.tag) } : {}),
        ...('originalPriceRial' in body
            ? { originalPriceRial: parsePrice(body.originalPriceRial) }
            : {}),
        ...('discountPercent' in body
            ? { discountPercent: parseDiscountPercent(body.discountPercent) }
            : {}),
        ...('categoryId' in body
            ? { categoryId: parseCatalogUuid(body.categoryId, 'categoryId') }
            : {}),
        ...(status === undefined ? {} : { status }),
        ...(specifications === undefined ? {} : { specifications }),
        ...(mainSpecs === undefined
            ? {}
            : {
                mainSpecs: specifications === undefined
                    ? mainSpecs
                    : resolveMainSpecifications(specifications, mainSpecs),
            }),
    };
}
export function parseUpdateVariantRequest(body) {
    if (!isRecord(body) ||
        !hasOnlyKeys(body, ['sku', 'size', 'color', 'isActive']) ||
        Object.keys(body).length === 0) {
        fail();
    }
    const size = 'size' in body ? parseRequiredOption(body.size, 'size') : undefined;
    const color = 'color' in body ? parseRequiredOption(body.color, 'color') : undefined;
    return {
        ...('sku' in body ? { sku: parseSku(body.sku) } : {}),
        ...(size === undefined ? {} : { size: size.value, sizeKey: size.key }),
        ...(color === undefined ? {} : { color: color.value, colorKey: color.key }),
        ...('isActive' in body ? { isActive: parseBoolean(body.isActive, 'isActive') } : {}),
    };
}
function parsePositiveQueryInteger(value, fallback, maximum) {
    if (value === undefined)
        return fallback;
    if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value))
        fail();
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || (maximum !== undefined && parsed > maximum))
        fail();
    return parsed;
}
function parseOptionalPriceQuery(value, field) {
    if (value === undefined)
        return undefined;
    if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value))
        fail([field]);
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed % 10 !== 0)
        fail([field]);
    return BigInt(parsed);
}
function parseOptionalDiscountPercentQuery(value) {
    if (value === undefined)
        return undefined;
    if (typeof value !== 'string' || !/^(?:0|[1-9][0-9]{0,2})$/u.test(value)) {
        fail(['maximumDiscountPercent']);
    }
    const parsed = Number(value);
    if (parsed > 100)
        fail(['maximumDiscountPercent']);
    return parsed;
}
function parseIsoDateTimeQuery(value, field) {
    if (value === undefined)
        return undefined;
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(value))
        fail([field]);
    const date = new Date(value);
    if (Number.isNaN(date.valueOf()) || date.toISOString() !== value)
        fail([field]);
    return date;
}
function parseProductTagFilters(value) {
    const values = Array.isArray(value) ? value : [value];
    if (values.length === 0 || values.length > MAX_PRODUCT_FILTER_VALUES)
        fail(['tags']);
    const tags = values.map((item) => {
        if (typeof item !== 'string')
            fail(['tags']);
        const tag = item.normalize('NFKC').trim().toLowerCase();
        if (!PRODUCT_TAG_PATTERN.test(tag) || tag.length > 80)
            fail(['tags']);
        return tag;
    });
    return [...new Set(tags)];
}
export function parseProductListQuery(query) {
    if (!isRecord(query) ||
        !hasOnlyKeys(query, [
            'page',
            'pageSize',
            'name',
            'tags',
            'categoryId',
            'size',
            'color',
            'status',
            'availability',
            'createdFrom',
            'createdTo',
            'minimumPriceRial',
            'maximumPriceRial',
            'maximumDiscountPercent',
        ])) {
        fail();
    }
    let status;
    if ('status' in query) {
        if (typeof query.status !== 'string' || !PRODUCT_STATUSES.has(query.status))
            fail(['status']);
        status = query.status;
    }
    let availability;
    if ('availability' in query) {
        if (typeof query.availability !== 'string' ||
            !PRODUCT_AVAILABILITIES.has(query.availability)) {
            fail(['availability']);
        }
        availability = query.availability;
    }
    const page = parsePositiveQueryInteger(query.page, 1);
    const pageSize = parsePositiveQueryInteger(query.pageSize, 25, 100);
    const name = 'name' in query ? normalizeSingleLine(query.name, 'name', 200) : undefined;
    const tags = 'tags' in query ? parseProductTagFilters(query.tags) : undefined;
    const size = 'size' in query ? parseNullableOption(query.size, 'size') : undefined;
    const color = 'color' in query ? parseNullableOption(query.color, 'color') : undefined;
    const createdFrom = parseIsoDateTimeQuery(query.createdFrom, 'createdFrom');
    const createdTo = parseIsoDateTimeQuery(query.createdTo, 'createdTo');
    const createdToExclusive = createdTo === undefined ? undefined : new Date(createdTo.valueOf() + 1000);
    const minimumPriceRial = parseOptionalPriceQuery(query.minimumPriceRial, 'minimumPriceRial');
    const maximumPriceRial = parseOptionalPriceQuery(query.maximumPriceRial, 'maximumPriceRial');
    const maximumDiscountPercent = parseOptionalDiscountPercentQuery(query.maximumDiscountPercent);
    if ((page - 1) * pageSize > MAX_DATABASE_INTEGER)
        fail(['page']);
    if (createdFrom !== undefined &&
        createdToExclusive !== undefined &&
        createdFrom >= createdToExclusive) {
        fail(['createdFrom', 'createdTo']);
    }
    if (minimumPriceRial !== undefined &&
        maximumPriceRial !== undefined &&
        minimumPriceRial > maximumPriceRial) {
        fail(['minimumPriceRial', 'maximumPriceRial']);
    }
    return {
        page,
        pageSize,
        ...(name === undefined ? {} : { name }),
        ...(tags === undefined ? {} : { tags }),
        ...('categoryId' in query
            ? { categoryId: parseCatalogUuid(query.categoryId, 'categoryId') }
            : {}),
        ...(size?.key === undefined || size.key === null ? {} : { sizeKey: size.key }),
        ...(color?.key === undefined || color.key === null ? {} : { colorKey: color.key }),
        ...(status === undefined ? {} : { status }),
        ...(availability === undefined ? {} : { availability }),
        ...(createdFrom === undefined ? {} : { createdFrom }),
        ...(createdToExclusive === undefined ? {} : { createdToExclusive }),
        ...(minimumPriceRial === undefined ? {} : { minimumPriceRial }),
        ...(maximumPriceRial === undefined ? {} : { maximumPriceRial }),
        ...(maximumDiscountPercent === undefined ? {} : { maximumDiscountPercent }),
    };
}
