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
let RatingRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var RatingRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            RatingRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        // وجود محصول را مستقل از داده‌های قابل‌اعتماد کاربر و بدون بارگذاری رکورد کامل بررسی می‌کند.
        productExists(productId) {
            return this.prisma.product
                .count({ where: { id: productId } })
                .then((count) => count === 1);
        }
        // وضعیت شخصی امتیاز و دیدگاه را در یک خواندن محدود و بدون افشای دادهٔ سایر مشتریان برمی‌گرداند.
        async customerProductState(customerId, productId) {
            const product = await this.prisma.product.findUnique({
                where: { id: productId },
                select: {
                    ratings: {
                        where: { customerId },
                        select: { score: true },
                        take: 1,
                    },
                    reviews: {
                        where: { customerId },
                        select: { text: true },
                        take: 1,
                    },
                },
            });
            return {
                productExists: product !== null,
                myRate: product?.ratings[0]?.score ?? null,
                myReview: product?.reviews[0]?.text ?? null,
            };
        }
        // قید یکتای مشتری و محصول را مرجع create/update هم‌زمان قرار می‌دهد تا ردیف تکراری ساخته نشود.
        async save(customerId, productId, score) {
            return this.prisma.productRating.upsert({
                where: { customerId_productId: { customerId, productId } },
                create: { customerId, productId, score },
                update: { score },
                select: { productId: true, score: true },
            });
        }
    };
    return RatingRepository = _classThis;
})();
export { RatingRepository };
