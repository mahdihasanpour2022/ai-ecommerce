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
import { PRODUCT_STATUS_OPTIONS, } from './product-option.dto.js';
import { mapProductOptionPersistenceError, mapProductSizeOptionPersistenceError, mapProductTagOptionPersistenceError, ProductOptionError, } from './product-option.errors.js';
let ProductOptionService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductOptionService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductOptionService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        constructor(repository) {
            this.repository = repository;
        }
        sizes() {
            return this.repository.sizes();
        }
        tags() {
            return this.repository.tags();
        }
        async createTag(input) {
            try {
                return await this.repository.createTag(input);
            }
            catch (error) {
                throw mapProductTagOptionPersistenceError(error) ?? error;
            }
        }
        async updateTag(currentEnglishName, input) {
            try {
                return await this.repository.updateTag(currentEnglishName, input);
            }
            catch (error) {
                throw mapProductTagOptionPersistenceError(error) ?? error;
            }
        }
        async deleteTag(englishName) {
            if (!(await this.repository.deleteTag(englishName))) {
                throw new ProductOptionError('PRODUCT_TAG_NOT_FOUND');
            }
        }
        colors() {
            return this.repository.colors();
        }
        async createColor(input) {
            try {
                return await this.repository.createColor(input);
            }
            catch (error) {
                throw mapProductOptionPersistenceError(error) ?? error;
            }
        }
        async updateColor(currentEnglishName, input) {
            try {
                return await this.repository.updateColor(currentEnglishName, input);
            }
            catch (error) {
                throw mapProductOptionPersistenceError(error) ?? error;
            }
        }
        async deleteColor(englishName) {
            if (!(await this.repository.deleteColor(englishName))) {
                throw new ProductOptionError('PRODUCT_COLOR_NOT_FOUND');
            }
        }
        async createSize(input) {
            try {
                return await this.repository.createSize(input);
            }
            catch (error) {
                throw mapProductSizeOptionPersistenceError(error) ?? error;
            }
        }
        async updateSize(currentEnglishName, input) {
            try {
                return await this.repository.updateSize(currentEnglishName, input);
            }
            catch (error) {
                throw mapProductSizeOptionPersistenceError(error) ?? error;
            }
        }
        async deleteSize(englishName) {
            if (!(await this.repository.deleteSize(englishName))) {
                throw new ProductOptionError('PRODUCT_SIZE_NOT_FOUND');
            }
        }
        statuses() {
            return PRODUCT_STATUS_OPTIONS;
        }
    };
    return ProductOptionService = _classThis;
})();
export { ProductOptionService };
