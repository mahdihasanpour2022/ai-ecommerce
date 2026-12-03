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
import { RatingError } from './rating.errors.js';
let RatingService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var RatingService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            RatingService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        purchaseEligibility;
        constructor(repository, purchaseEligibility) {
            this.repository = repository;
            this.purchaseEligibility = purchaseEligibility;
        }
        // صلاحیت امتیاز و دیدگاه را از یک حقیقت خرید و وضعیت شخصی همان مشتری می‌سازد.
        async eligibility(customerId, productId) {
            const state = await this.repository.customerProductState(customerId, productId);
            if (!state.productExists) {
                throw new RatingError('PRODUCT_NOT_FOUND');
            }
            const hasPurchased = await this.purchaseEligibility.canCustomerUsePurchasedProduct(customerId, productId);
            return {
                canRate: hasPurchased,
                myRate: state.myRate,
                canReview: hasPurchased,
                myReview: state.myReview,
            };
        }
        // پیش از upsert، وجود محصول و خرید معتبر همان مشتری احراز‌شده را دوباره از داده‌های پایدار می‌سنجد.
        async submit(customerId, productId, input) {
            if (!(await this.repository.productExists(productId))) {
                throw new RatingError('PRODUCT_NOT_FOUND');
            }
            if (!(await this.purchaseEligibility.canCustomerUsePurchasedProduct(customerId, productId))) {
                throw new RatingError('PRODUCT_NOT_PURCHASED');
            }
            return this.repository.save(customerId, productId, input.score);
        }
    };
    return RatingService = _classThis;
})();
export { RatingService };
