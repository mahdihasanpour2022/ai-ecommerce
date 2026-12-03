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
import { PublicProductReviewListResponseDto } from '../review/review.dto.js';
import { normalizeSingleLine, ProductRateDto, ProductSpecificationDto } from './product.dto.js';
import { ProductError } from './product.errors.js';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const PRODUCT_TAG_PATTERN = /^[a-z]+(?:_[a-z]+)*$/u;
const MAX_DATABASE_INTEGER = 2_147_483_647;
const MAX_PRODUCT_SPECIFICATIONS = 30;
const MAX_MAIN_PRODUCT_SPECIFICATIONS = 3;
const MAX_FILTER_VALUES = 50;
let PublicProductPriceRangeDto = (() => {
    let _minimumPriceRial_decorators;
    let _minimumPriceRial_initializers = [];
    let _minimumPriceRial_extraInitializers = [];
    let _maximumPriceRial_decorators;
    let _maximumPriceRial_initializers = [];
    let _maximumPriceRial_extraInitializers = [];
    return class PublicProductPriceRangeDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _minimumPriceRial_decorators = [ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _maximumPriceRial_decorators = [ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            __esDecorate(null, null, _minimumPriceRial_decorators, { kind: "field", name: "minimumPriceRial", static: false, private: false, access: { has: obj => "minimumPriceRial" in obj, get: obj => obj.minimumPriceRial, set: (obj, value) => { obj.minimumPriceRial = value; } }, metadata: _metadata }, _minimumPriceRial_initializers, _minimumPriceRial_extraInitializers);
            __esDecorate(null, null, _maximumPriceRial_decorators, { kind: "field", name: "maximumPriceRial", static: false, private: false, access: { has: obj => "maximumPriceRial" in obj, get: obj => obj.maximumPriceRial, set: (obj, value) => { obj.maximumPriceRial = value; } }, metadata: _metadata }, _maximumPriceRial_initializers, _maximumPriceRial_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        minimumPriceRial = __runInitializers(this, _minimumPriceRial_initializers, void 0);
        maximumPriceRial = (__runInitializers(this, _minimumPriceRial_extraInitializers), __runInitializers(this, _maximumPriceRial_initializers, void 0));
        constructor() {
            __runInitializers(this, _maximumPriceRial_extraInitializers);
        }
    };
})();
export { PublicProductPriceRangeDto };
let PublicCategoryDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _src_decorators;
    let _src_initializers = [];
    let _src_extraInitializers = [];
    let _children_decorators;
    let _children_initializers = [];
    let _children_extraInitializers = [];
    return class PublicCategoryDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 120 })];
            _src_decorators = [ApiProperty({
                    type: String,
                    nullable: true,
                    example: '/api/v1/catalog/category-images/00000000-0000-4000-8000-000000000000/content',
                })];
            _children_decorators = [ApiProperty({ type: () => PublicCategoryDto, isArray: true })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _src_decorators, { kind: "field", name: "src", static: false, private: false, access: { has: obj => "src" in obj, get: obj => obj.src, set: (obj, value) => { obj.src = value; } }, metadata: _metadata }, _src_initializers, _src_extraInitializers);
            __esDecorate(null, null, _children_decorators, { kind: "field", name: "children", static: false, private: false, access: { has: obj => "children" in obj, get: obj => obj.children, set: (obj, value) => { obj.children = value; } }, metadata: _metadata }, _children_initializers, _children_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        name = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        src = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _src_initializers, void 0));
        children = (__runInitializers(this, _src_extraInitializers), __runInitializers(this, _children_initializers, void 0));
        constructor() {
            __runInitializers(this, _children_extraInitializers);
        }
    };
})();
export { PublicCategoryDto };
let PublicProductCategoryDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    return class PublicProductCategoryDto {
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
export { PublicProductCategoryDto };
let PublicProductImageDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _url_decorators;
    let _url_initializers = [];
    let _url_extraInitializers = [];
    let _width_decorators;
    let _width_initializers = [];
    let _width_extraInitializers = [];
    let _height_decorators;
    let _height_initializers = [];
    let _height_extraInitializers = [];
    let _mediaType_decorators;
    let _mediaType_initializers = [];
    let _mediaType_extraInitializers = [];
    return class PublicProductImageDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _url_decorators = [ApiProperty({
                    example: '/api/v1/catalog/product-images/00000000-0000-4000-8000-000000000000/content',
                })];
            _width_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            _height_decorators = [ApiProperty({ minimum: 1, maximum: 8192 })];
            _mediaType_decorators = [ApiProperty({ enum: ProductImageMediaType })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _url_decorators, { kind: "field", name: "url", static: false, private: false, access: { has: obj => "url" in obj, get: obj => obj.url, set: (obj, value) => { obj.url = value; } }, metadata: _metadata }, _url_initializers, _url_extraInitializers);
            __esDecorate(null, null, _width_decorators, { kind: "field", name: "width", static: false, private: false, access: { has: obj => "width" in obj, get: obj => obj.width, set: (obj, value) => { obj.width = value; } }, metadata: _metadata }, _width_initializers, _width_extraInitializers);
            __esDecorate(null, null, _height_decorators, { kind: "field", name: "height", static: false, private: false, access: { has: obj => "height" in obj, get: obj => obj.height, set: (obj, value) => { obj.height = value; } }, metadata: _metadata }, _height_initializers, _height_extraInitializers);
            __esDecorate(null, null, _mediaType_decorators, { kind: "field", name: "mediaType", static: false, private: false, access: { has: obj => "mediaType" in obj, get: obj => obj.mediaType, set: (obj, value) => { obj.mediaType = value; } }, metadata: _metadata }, _mediaType_initializers, _mediaType_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        url = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _url_initializers, void 0));
        width = (__runInitializers(this, _url_extraInitializers), __runInitializers(this, _width_initializers, void 0));
        height = (__runInitializers(this, _width_extraInitializers), __runInitializers(this, _height_initializers, void 0));
        mediaType = (__runInitializers(this, _height_extraInitializers), __runInitializers(this, _mediaType_initializers, void 0));
        constructor() {
            __runInitializers(this, _mediaType_extraInitializers);
        }
    };
})();
export { PublicProductImageDto };
let PublicProductSummaryDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    let _category_decorators;
    let _category_initializers = [];
    let _category_extraInitializers = [];
    let _image_decorators;
    let _image_initializers = [];
    let _image_extraInitializers = [];
    let _alt_decorators;
    let _alt_initializers = [];
    let _alt_extraInitializers = [];
    let _original_price_decorators;
    let _original_price_initializers = [];
    let _original_price_extraInitializers = [];
    let _final_price_decorators;
    let _final_price_initializers = [];
    let _final_price_extraInitializers = [];
    let _discount_decorators;
    let _discount_initializers = [];
    let _discount_extraInitializers = [];
    let _currency_decorators;
    let _currency_initializers = [];
    let _currency_extraInitializers = [];
    let _quantity_decorators;
    let _quantity_initializers = [];
    let _quantity_extraInitializers = [];
    let _isAvailable_decorators;
    let _isAvailable_initializers = [];
    let _isAvailable_extraInitializers = [];
    let _rate_decorators;
    let _rate_initializers = [];
    let _rate_extraInitializers = [];
    return class PublicProductSummaryDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _name_decorators = [ApiProperty({ minLength: 1, maxLength: 200 })];
            _description_decorators = [ApiProperty({ minLength: 1, maxLength: 5000 })];
            _category_decorators = [ApiProperty({ type: () => PublicProductCategoryDto })];
            _image_decorators = [ApiProperty({
                    example: '/api/v1/catalog/product-images/00000000-0000-4000-8000-000000000000/content',
                })];
            _alt_decorators = [ApiProperty({ minLength: 1, maxLength: 200 })];
            _original_price_decorators = [ApiProperty({ minimum: 10, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 10 })];
            _final_price_decorators = [ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })];
            _discount_decorators = [ApiProperty({ minimum: 0, maximum: 100 })];
            _currency_decorators = [ApiProperty({ enum: ['IRR', 'IRT'], example: 'IRR' })];
            _quantity_decorators = [ApiProperty({ minimum: 0, maximum: MAX_DATABASE_INTEGER })];
            _isAvailable_decorators = [ApiProperty()];
            _rate_decorators = [ApiProperty({ type: () => ProductRateDto, example: { rateScore: 4.3, rateCount: 12 } })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
            __esDecorate(null, null, _category_decorators, { kind: "field", name: "category", static: false, private: false, access: { has: obj => "category" in obj, get: obj => obj.category, set: (obj, value) => { obj.category = value; } }, metadata: _metadata }, _category_initializers, _category_extraInitializers);
            __esDecorate(null, null, _image_decorators, { kind: "field", name: "image", static: false, private: false, access: { has: obj => "image" in obj, get: obj => obj.image, set: (obj, value) => { obj.image = value; } }, metadata: _metadata }, _image_initializers, _image_extraInitializers);
            __esDecorate(null, null, _alt_decorators, { kind: "field", name: "alt", static: false, private: false, access: { has: obj => "alt" in obj, get: obj => obj.alt, set: (obj, value) => { obj.alt = value; } }, metadata: _metadata }, _alt_initializers, _alt_extraInitializers);
            __esDecorate(null, null, _original_price_decorators, { kind: "field", name: "original_price", static: false, private: false, access: { has: obj => "original_price" in obj, get: obj => obj.original_price, set: (obj, value) => { obj.original_price = value; } }, metadata: _metadata }, _original_price_initializers, _original_price_extraInitializers);
            __esDecorate(null, null, _final_price_decorators, { kind: "field", name: "final_price", static: false, private: false, access: { has: obj => "final_price" in obj, get: obj => obj.final_price, set: (obj, value) => { obj.final_price = value; } }, metadata: _metadata }, _final_price_initializers, _final_price_extraInitializers);
            __esDecorate(null, null, _discount_decorators, { kind: "field", name: "discount", static: false, private: false, access: { has: obj => "discount" in obj, get: obj => obj.discount, set: (obj, value) => { obj.discount = value; } }, metadata: _metadata }, _discount_initializers, _discount_extraInitializers);
            __esDecorate(null, null, _currency_decorators, { kind: "field", name: "currency", static: false, private: false, access: { has: obj => "currency" in obj, get: obj => obj.currency, set: (obj, value) => { obj.currency = value; } }, metadata: _metadata }, _currency_initializers, _currency_extraInitializers);
            __esDecorate(null, null, _quantity_decorators, { kind: "field", name: "quantity", static: false, private: false, access: { has: obj => "quantity" in obj, get: obj => obj.quantity, set: (obj, value) => { obj.quantity = value; } }, metadata: _metadata }, _quantity_initializers, _quantity_extraInitializers);
            __esDecorate(null, null, _isAvailable_decorators, { kind: "field", name: "isAvailable", static: false, private: false, access: { has: obj => "isAvailable" in obj, get: obj => obj.isAvailable, set: (obj, value) => { obj.isAvailable = value; } }, metadata: _metadata }, _isAvailable_initializers, _isAvailable_extraInitializers);
            __esDecorate(null, null, _rate_decorators, { kind: "field", name: "rate", static: false, private: false, access: { has: obj => "rate" in obj, get: obj => obj.rate, set: (obj, value) => { obj.rate = value; } }, metadata: _metadata }, _rate_initializers, _rate_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        name = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _name_initializers, void 0));
        description = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _description_initializers, void 0));
        category = (__runInitializers(this, _description_extraInitializers), __runInitializers(this, _category_initializers, void 0));
        image = (__runInitializers(this, _category_extraInitializers), __runInitializers(this, _image_initializers, void 0));
        alt = (__runInitializers(this, _image_extraInitializers), __runInitializers(this, _alt_initializers, void 0));
        original_price = (__runInitializers(this, _alt_extraInitializers), __runInitializers(this, _original_price_initializers, void 0));
        final_price = (__runInitializers(this, _original_price_extraInitializers), __runInitializers(this, _final_price_initializers, void 0));
        discount = (__runInitializers(this, _final_price_extraInitializers), __runInitializers(this, _discount_initializers, void 0));
        currency = (__runInitializers(this, _discount_extraInitializers), __runInitializers(this, _currency_initializers, void 0));
        quantity = (__runInitializers(this, _currency_extraInitializers), __runInitializers(this, _quantity_initializers, void 0));
        isAvailable = (__runInitializers(this, _quantity_extraInitializers), __runInitializers(this, _isAvailable_initializers, void 0));
        rate = (__runInitializers(this, _isAvailable_extraInitializers), __runInitializers(this, _rate_initializers, void 0));
        constructor() {
            __runInitializers(this, _rate_extraInitializers);
        }
    };
})();
export { PublicProductSummaryDto };
let PublicProductColorNameDto = (() => {
    let _persianColorName_decorators;
    let _persianColorName_initializers = [];
    let _persianColorName_extraInitializers = [];
    let _englishColorName_decorators;
    let _englishColorName_initializers = [];
    let _englishColorName_extraInitializers = [];
    return class PublicProductColorNameDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _persianColorName_decorators = [ApiProperty({ minLength: 1, maxLength: 80, nullable: true, example: 'آبی' })];
            _englishColorName_decorators = [ApiProperty({ minLength: 1, maxLength: 80, example: 'blue' })];
            __esDecorate(null, null, _persianColorName_decorators, { kind: "field", name: "persianColorName", static: false, private: false, access: { has: obj => "persianColorName" in obj, get: obj => obj.persianColorName, set: (obj, value) => { obj.persianColorName = value; } }, metadata: _metadata }, _persianColorName_initializers, _persianColorName_extraInitializers);
            __esDecorate(null, null, _englishColorName_decorators, { kind: "field", name: "englishColorName", static: false, private: false, access: { has: obj => "englishColorName" in obj, get: obj => obj.englishColorName, set: (obj, value) => { obj.englishColorName = value; } }, metadata: _metadata }, _englishColorName_initializers, _englishColorName_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        persianColorName = __runInitializers(this, _persianColorName_initializers, void 0);
        englishColorName = (__runInitializers(this, _persianColorName_extraInitializers), __runInitializers(this, _englishColorName_initializers, void 0));
        constructor() {
            __runInitializers(this, _englishColorName_extraInitializers);
        }
    };
})();
export { PublicProductColorNameDto };
let PublicProductVariantDto = (() => {
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _size_decorators;
    let _size_initializers = [];
    let _size_extraInitializers = [];
    let _color_decorators;
    let _color_initializers = [];
    let _color_extraInitializers = [];
    let _isAvailable_decorators;
    let _isAvailable_initializers = [];
    let _isAvailable_extraInitializers = [];
    let _image_decorators;
    let _image_initializers = [];
    let _image_extraInitializers = [];
    return class PublicProductVariantDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _id_decorators = [ApiProperty({ format: 'uuid' })];
            _size_decorators = [ApiProperty({ minLength: 1, maxLength: 80, nullable: true, example: 'lg' })];
            _color_decorators = [ApiProperty({ type: () => PublicProductColorNameDto, nullable: true })];
            _isAvailable_decorators = [ApiProperty()];
            _image_decorators = [ApiProperty({ type: () => PublicProductImageDto, nullable: true })];
            __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
            __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
            __esDecorate(null, null, _color_decorators, { kind: "field", name: "color", static: false, private: false, access: { has: obj => "color" in obj, get: obj => obj.color, set: (obj, value) => { obj.color = value; } }, metadata: _metadata }, _color_initializers, _color_extraInitializers);
            __esDecorate(null, null, _isAvailable_decorators, { kind: "field", name: "isAvailable", static: false, private: false, access: { has: obj => "isAvailable" in obj, get: obj => obj.isAvailable, set: (obj, value) => { obj.isAvailable = value; } }, metadata: _metadata }, _isAvailable_initializers, _isAvailable_extraInitializers);
            __esDecorate(null, null, _image_decorators, { kind: "field", name: "image", static: false, private: false, access: { has: obj => "image" in obj, get: obj => obj.image, set: (obj, value) => { obj.image = value; } }, metadata: _metadata }, _image_initializers, _image_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        id = __runInitializers(this, _id_initializers, void 0);
        size = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _size_initializers, void 0));
        color = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _color_initializers, void 0));
        isAvailable = (__runInitializers(this, _color_extraInitializers), __runInitializers(this, _isAvailable_initializers, void 0));
        image = (__runInitializers(this, _isAvailable_extraInitializers), __runInitializers(this, _image_initializers, void 0));
        constructor() {
            __runInitializers(this, _image_extraInitializers);
        }
    };
})();
export { PublicProductVariantDto };
let PublicProductDetailDto = (() => {
    let _classSuper = PublicProductSummaryDto;
    let _isFavorite_decorators;
    let _isFavorite_initializers = [];
    let _isFavorite_extraInitializers = [];
    let _categoryPath_decorators;
    let _categoryPath_initializers = [];
    let _categoryPath_extraInitializers = [];
    let _variants_decorators;
    let _variants_initializers = [];
    let _variants_extraInitializers = [];
    let _specifications_decorators;
    let _specifications_initializers = [];
    let _specifications_extraInitializers = [];
    let _mainSpecs_decorators;
    let _mainSpecs_initializers = [];
    let _mainSpecs_extraInitializers = [];
    let _reviews_decorators;
    let _reviews_initializers = [];
    let _reviews_extraInitializers = [];
    return class PublicProductDetailDto extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _isFavorite_decorators = [ApiProperty({
                    description: 'Whether the authenticated Customer has favorited this Product; false for guests.',
                    example: false,
                })];
            _categoryPath_decorators = [ApiProperty({ type: () => PublicProductCategoryDto, isArray: true, maxItems: 6 })];
            _variants_decorators = [ApiProperty({ type: () => PublicProductVariantDto, isArray: true, minItems: 1 })];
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
            _reviews_decorators = [ApiProperty({ type: () => PublicProductReviewListResponseDto })];
            __esDecorate(null, null, _isFavorite_decorators, { kind: "field", name: "isFavorite", static: false, private: false, access: { has: obj => "isFavorite" in obj, get: obj => obj.isFavorite, set: (obj, value) => { obj.isFavorite = value; } }, metadata: _metadata }, _isFavorite_initializers, _isFavorite_extraInitializers);
            __esDecorate(null, null, _categoryPath_decorators, { kind: "field", name: "categoryPath", static: false, private: false, access: { has: obj => "categoryPath" in obj, get: obj => obj.categoryPath, set: (obj, value) => { obj.categoryPath = value; } }, metadata: _metadata }, _categoryPath_initializers, _categoryPath_extraInitializers);
            __esDecorate(null, null, _variants_decorators, { kind: "field", name: "variants", static: false, private: false, access: { has: obj => "variants" in obj, get: obj => obj.variants, set: (obj, value) => { obj.variants = value; } }, metadata: _metadata }, _variants_initializers, _variants_extraInitializers);
            __esDecorate(null, null, _specifications_decorators, { kind: "field", name: "specifications", static: false, private: false, access: { has: obj => "specifications" in obj, get: obj => obj.specifications, set: (obj, value) => { obj.specifications = value; } }, metadata: _metadata }, _specifications_initializers, _specifications_extraInitializers);
            __esDecorate(null, null, _mainSpecs_decorators, { kind: "field", name: "mainSpecs", static: false, private: false, access: { has: obj => "mainSpecs" in obj, get: obj => obj.mainSpecs, set: (obj, value) => { obj.mainSpecs = value; } }, metadata: _metadata }, _mainSpecs_initializers, _mainSpecs_extraInitializers);
            __esDecorate(null, null, _reviews_decorators, { kind: "field", name: "reviews", static: false, private: false, access: { has: obj => "reviews" in obj, get: obj => obj.reviews, set: (obj, value) => { obj.reviews = value; } }, metadata: _metadata }, _reviews_initializers, _reviews_extraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        isFavorite = __runInitializers(this, _isFavorite_initializers, void 0);
        categoryPath = (__runInitializers(this, _isFavorite_extraInitializers), __runInitializers(this, _categoryPath_initializers, void 0));
        variants = (__runInitializers(this, _categoryPath_extraInitializers), __runInitializers(this, _variants_initializers, void 0));
        specifications = (__runInitializers(this, _variants_extraInitializers), __runInitializers(this, _specifications_initializers, void 0));
        mainSpecs = (__runInitializers(this, _specifications_extraInitializers), __runInitializers(this, _mainSpecs_initializers, void 0));
        reviews = (__runInitializers(this, _mainSpecs_extraInitializers), __runInitializers(this, _reviews_initializers, void 0));
        constructor() {
            super(...arguments);
            __runInitializers(this, _reviews_extraInitializers);
        }
    };
})();
export { PublicProductDetailDto };
let PublicProductListResponseDto = (() => {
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
    return class PublicProductListResponseDto {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _items_decorators = [ApiProperty({ type: () => PublicProductSummaryDto, isArray: true })];
            _page_decorators = [ApiProperty({ minimum: 1 })];
            _pageSize_decorators = [ApiProperty({ minimum: 1, maximum: 60, default: 24 })];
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
export { PublicProductListResponseDto };
export function parsePublicProductListQuery(query) {
    if (query === null || Array.isArray(query) || typeof query !== 'object')
        fail();
    const record = query;
    if (!Object.keys(record).every((key) => [
        'page',
        'pageSize',
        'name',
        'categories',
        'tags',
        'color',
        'size',
        'minimumPriceRial',
        'maximumPriceRial',
    ].includes(key))) {
        fail();
    }
    const page = positiveInteger(record.page, 1);
    const pageSize = positiveInteger(record.pageSize, 24, 60);
    const name = 'name' in record ? publicProductNameSearch(record.name) : undefined;
    const colorKey = 'color' in record ? publicProductColorKey(record.color) : undefined;
    const sizeKey = 'size' in record ? publicProductOptionKey(record.size, 'size') : undefined;
    const minimumPriceRial = publicProductPrice(record.minimumPriceRial, 'minimumPriceRial');
    const maximumPriceRial = publicProductPrice(record.maximumPriceRial, 'maximumPriceRial');
    if (minimumPriceRial !== undefined &&
        maximumPriceRial !== undefined &&
        minimumPriceRial > maximumPriceRial) {
        fail(['minimumPriceRial', 'maximumPriceRial']);
    }
    if ((page - 1) * pageSize > MAX_DATABASE_INTEGER)
        fail(['page']);
    return {
        page,
        pageSize,
        ...(name === undefined ? {} : { name }),
        ...(colorKey === undefined ? {} : { colorKey }),
        ...(sizeKey === undefined ? {} : { sizeKey }),
        ...(minimumPriceRial === undefined ? {} : { minimumPriceRial }),
        ...(maximumPriceRial === undefined ? {} : { maximumPriceRial }),
        ...('categories' in record
            ? {
                categories: parseFilterArray(record.categories, 'categories', (value) => publicCatalogUuid(value, 'categories')),
            }
            : {}),
        ...('tags' in record ? { tags: parseFilterArray(record.tags, 'tags', publicProductTag) } : {}),
    };
}
function publicProductPrice(value, field) {
    if (value === undefined)
        return undefined;
    if (typeof value !== 'string' || !/^(?:0|[1-9][0-9]*)$/u.test(value))
        fail([field]);
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed))
        fail([field]);
    return BigInt(parsed);
}
function publicProductColorKey(value) {
    return publicProductOptionKey(value, 'color');
}
function publicProductOptionKey(value, field) {
    return normalizeSingleLine(value, field, 80).toUpperCase().toLowerCase();
}
function publicProductNameSearch(value) {
    if (typeof value !== 'string')
        fail(['name']);
    const normalized = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
    return normalized === '' ? '' : normalizeSingleLine(normalized, 'name', 200);
}
function parseFilterArray(value, field, parse) {
    const values = Array.isArray(value) ? value : [value];
    if (values.length === 0 || values.length > MAX_FILTER_VALUES)
        fail([field]);
    return [...new Set(values.map(parse))];
}
function publicProductTag(value) {
    if (typeof value !== 'string')
        fail(['tags']);
    const tag = value.normalize('NFKC').trim().toLowerCase();
    if (!PRODUCT_TAG_PATTERN.test(tag) || tag.length > 80)
        fail(['tags']);
    return tag;
}
export function publicCatalogUuid(value, field) {
    if (typeof value !== 'string' || !UUID_PATTERN.test(value))
        fail([field]);
    return value;
}
function positiveInteger(value, fallback, maximum) {
    if (value === undefined)
        return fallback;
    if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value))
        fail();
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || (maximum !== undefined && parsed > maximum))
        fail();
    return parsed;
}
function fail(details = []) {
    throw new ProductError('VALIDATION_FAILED', details);
}
