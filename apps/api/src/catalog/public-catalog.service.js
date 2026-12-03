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
import { productSpecificationsToDto } from './product.dto.js';
import { ProductError } from './product.errors.js';
import { mainSpecificationsFromKeys, persistedSpecifications } from './product-specification.js';
let PublicCatalogService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var PublicCatalogService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            PublicCatalogService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        options;
        reviews;
        constructor(repository, options, reviews) {
            this.repository = repository;
            this.options = options;
            this.reviews = reviews;
        }
        colors() {
            return this.options.colors();
        }
        sizes() {
            return this.options.sizes();
        }
        async priceRange() {
            const range = await this.repository.priceRange();
            return {
                minimumPriceRial: range.minimumPriceRial === null ? 0 : safeRial(range.minimumPriceRial),
                maximumPriceRial: range.maximumPriceRial === null ? 0 : safeRial(range.maximumPriceRial),
            };
        }
        async categories() {
            return publicCategoryTree(await this.repository.categories());
        }
        async products(query) {
            if (query.name === '') {
                return {
                    items: [],
                    page: query.page,
                    pageSize: query.pageSize,
                    totalItems: 0,
                    totalPages: 0,
                };
            }
            const result = await this.repository.products(query);
            if (!result.categoryExists)
                throw new ProductError('CATEGORY_NOT_FOUND');
            return {
                items: result.rows.map(publicListSummary),
                page: query.page,
                pageSize: query.pageSize,
                totalItems: result.totalItems,
                totalPages: Math.ceil(result.totalItems / query.pageSize),
            };
        }
        // جزئیات عمومی محصول را فقط در صورت وجود هویت معتبر با وضعیت علاقه‌مندی همان مشتری ترکیب می‌کند.
        async product(id, customerId = null) {
            const product = await this.repository.product(id);
            if (product === null)
                throw new ProductError('PRODUCT_NOT_FOUND');
            const [categoryPath, colors, isFavorite, reviews] = await Promise.all([
                this.repository.categoryPath(product.categoryId),
                this.options.colors(),
                customerId === null ? false : this.repository.isFavorite(customerId, id),
                this.reviews.initialProductPage(id),
            ]);
            if (categoryPath.length === 0)
                throw new Error('Persisted Product Category is missing.');
            const colorOptions = new Map(colors.map((color) => [color['english-color-name'], color]));
            const specifications = persistedSpecifications(product.specifications);
            return {
                ...publicDetailSummary(product),
                isFavorite,
                description: product.description ?? failPersistedProduct(),
                specifications: productSpecificationsToDto(specifications),
                mainSpecs: productSpecificationsToDto(mainSpecificationsFromKeys(specifications, product.mainSpecKeys)),
                reviews,
                categoryPath,
                variants: product.variants.map((variant, index) => publicVariant(variant, colorOptions, index === 0 ? product.images[0] : undefined)),
            };
        }
    };
    return PublicCatalogService = _classThis;
})();
export { PublicCatalogService };
export function publicCategoryTree(rows) {
    const nodes = new Map(rows.map((row) => [
        row.id,
        {
            id: row.id,
            name: row.name,
            src: row.image === null ? null : `/api/v1/catalog/category-images/${row.image.id}/content`,
            children: [],
        },
    ]));
    const roots = [];
    for (const row of rows) {
        const node = nodes.get(row.id);
        if (node === undefined)
            continue;
        if (row.parentId === null)
            roots.push(node);
        else {
            const parent = nodes.get(row.parentId);
            if (parent === undefined)
                throw new Error('Persisted Category parent is missing.');
            parent.children.push(node);
        }
    }
    return roots;
}
function publicListSummary(product) {
    return publicSummaryFields(product, safeQuantity(product.quantity), product.isAvailable);
}
function publicDetailSummary(product) {
    if (product.variants.length === 0)
        failPersistedProduct();
    return publicSummaryFields(product, safeQuantity(product.variants.reduce((total, { inventory }) => {
        if (inventory === null)
            failPersistedProduct();
        return total + BigInt(inventory.onHandQuantity);
    }, 0n)), product.variants.some(({ inventory }) => {
        if (inventory === null)
            failPersistedProduct();
        return inventory.onHandQuantity > 0;
    }));
}
function publicSummaryFields(product, quantity, isAvailable) {
    // تصویر واریانت اول اولویت دارد و تصویر قدیمی محصول فقط برای داده‌های قبل از migration استفاده می‌شود.
    const mainImage = product.variants[0]?.image ?? product.images[0];
    if (mainImage === null || mainImage === undefined || product.description === null) {
        failPersistedProduct();
    }
    const originalPriceRial = safeRial(product.originalPriceRial);
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.category,
        image: publicImage(mainImage).url,
        alt: product.name,
        original_price: originalPriceRial,
        final_price: finalPriceRial(product.originalPriceRial, product.discountPercent),
        discount: product.discountPercent,
        currency: 'IRR',
        quantity,
        isAvailable,
        rate: product.rate,
    };
}
function publicVariant(variant, colorOptions, legacyImage) {
    if (variant.inventory === null)
        failPersistedProduct();
    const colorOption = variant.color === null ? undefined : colorOptions.get(variant.color.toLowerCase());
    return {
        id: variant.id,
        size: variant.size,
        color: variant.color === null
            ? null
            : {
                persianColorName: colorOption?.['persian-color-name'] ?? null,
                englishColorName: colorOption?.['english-color-name'] ?? variant.color,
            },
        isAvailable: variant.inventory.onHandQuantity > 0,
        image: variant.image === null && legacyImage === undefined
            ? null
            : publicImage(variant.image ?? legacyImage ?? failPersistedProduct()),
    };
}
function publicImage(image) {
    return {
        id: image.id,
        url: `/api/v1/catalog/product-images/${image.id}/content`,
        width: image.width,
        height: image.height,
        mediaType: image.mediaType,
    };
}
function safeRial(value) {
    const result = Number(value);
    if (!Number.isSafeInteger(result))
        failPersistedProduct();
    return result;
}
function safeQuantity(value) {
    const result = Number(value);
    if (!Number.isSafeInteger(result) || result < 0)
        failPersistedProduct();
    return result;
}
function finalPriceRial(originalPriceRial, discountPercent) {
    return safeRial((originalPriceRial * BigInt(100 - discountPercent)) / 100n);
}
function failPersistedProduct() {
    throw new Error('Persisted Active Product is incomplete.');
}
