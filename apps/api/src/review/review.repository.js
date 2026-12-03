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
let ReviewRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ReviewRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ReviewRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        // وجود محصول را بدون بارگذاری داده‌های غیرضروری بررسی می‌کند.
        productExists(productId) {
            return this.prisma.product
                .count({ where: { id: productId } })
                .then((count) => count === 1);
        }
        publicProductExists(productId) {
            return this.prisma.product
                .count({ where: { id: productId, status: 'ACTIVE' } })
                .then((count) => count === 1);
        }
        async list(productId, query) {
            const where = { productId };
            const [totalItems, rows] = await Promise.all([
                this.prisma.productReview.count({ where }),
                this.prisma.productReview.findMany({
                    where,
                    skip: (query.page - 1) * query.pageSize,
                    take: query.pageSize,
                    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                    select: {
                        id: true,
                        text: true,
                        createdAt: true,
                        customer: {
                            select: {
                                firstName: true,
                                lastName: true,
                                ratings: {
                                    where: { productId },
                                    take: 1,
                                    select: { score: true },
                                },
                            },
                        },
                    },
                }),
            ]);
            return { rows, totalItems };
        }
        // درج اتمیک و قید یکتای پایگاه‌داده از ثبت هم‌زمان دیدگاه تکراری جلوگیری می‌کنند.
        create(customerId, productId, text) {
            return this.prisma.productReview
                .create({
                data: { customerId, productId, text },
                select: { id: true },
            })
                .then(({ id }) => ({ id, isPublished: true }));
        }
    };
    return ReviewRepository = _classThis;
})();
export { ReviewRepository };
