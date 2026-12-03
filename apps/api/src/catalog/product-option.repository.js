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
const colorSelect = { englishName: true, persianName: true, hexCode: true };
const sizeSelect = { englishName: true };
const tagSelect = { englishName: true };
function toColorOption(row) {
    return {
        'persian-color-name': row.persianName,
        'english-color-name': row.englishName,
        'hex-code': row.hexCode,
    };
}
function toSizeOption(row) {
    return {
        'english-size-name': row.englishName,
    };
}
function toTagOption(row) {
    return { 'english-tag-name': row.englishName };
}
let ProductOptionRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductOptionRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductOptionRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        async colors() {
            const rows = await this.prisma.productColorOption.findMany({
                orderBy: [{ createdAt: 'asc' }, { englishName: 'asc' }],
                select: colorSelect,
            });
            return rows.map(toColorOption);
        }
        async sizes() {
            const rows = await this.prisma.productSizeOption.findMany({
                orderBy: [{ createdAt: 'asc' }, { englishName: 'asc' }],
                select: sizeSelect,
            });
            return rows.map(toSizeOption);
        }
        async tags() {
            const rows = await this.prisma.productTagOption.findMany({
                orderBy: [{ createdAt: 'asc' }, { englishName: 'asc' }],
                select: tagSelect,
            });
            return rows.map(toTagOption);
        }
        async createTag(input) {
            return toTagOption(await this.prisma.productTagOption.create({ data: input, select: tagSelect }));
        }
        // تغییر نام برچسب را هم‌زمان روی محصولاتی که از آن استفاده می‌کنند اعمال می‌کند.
        async updateTag(currentEnglishName, input) {
            return this.prisma.$transaction(async (transaction) => {
                const updated = await transaction.productTagOption.update({
                    where: { englishName: currentEnglishName },
                    data: input,
                    select: tagSelect,
                });
                if (currentEnglishName !== input.englishName) {
                    await transaction.product.updateMany({
                        where: { tag: currentEnglishName },
                        data: { tag: input.englishName },
                    });
                }
                return toTagOption(updated);
            });
        }
        // حذف برچسب، مقدار آن را از محصولات مرتبط نیز پاک می‌کند تا داده منسوخ باقی نماند.
        async deleteTag(englishName) {
            return this.prisma.$transaction(async (transaction) => {
                const deleted = await transaction.productTagOption.deleteMany({ where: { englishName } });
                if (deleted.count === 0)
                    return false;
                await transaction.product.updateMany({ where: { tag: englishName }, data: { tag: null } });
                return true;
            });
        }
        async createSize(input) {
            return toSizeOption(await this.prisma.productSizeOption.create({
                data: { englishName: input.englishName, persianName: input.englishName },
                select: sizeSelect,
            }));
        }
        async updateSize(currentEnglishName, input) {
            return this.prisma.$transaction(async (transaction) => {
                const updated = await transaction.productSizeOption.update({
                    where: { englishName: currentEnglishName },
                    data: { englishName: input.englishName, persianName: input.englishName },
                    select: sizeSelect,
                });
                if (currentEnglishName !== input.englishName) {
                    await transaction.productVariant.updateMany({
                        where: { sizeKey: currentEnglishName },
                        data: { size: input.englishName, sizeKey: input.englishName },
                    });
                }
                return toSizeOption(updated);
            });
        }
        async deleteSize(englishName) {
            const result = await this.prisma.productSizeOption.deleteMany({ where: { englishName } });
            return result.count === 1;
        }
        async createColor(input) {
            return toColorOption(await this.prisma.productColorOption.create({ data: input, select: colorSelect }));
        }
        async updateColor(currentEnglishName, input) {
            return this.prisma.$transaction(async (transaction) => {
                const updated = await transaction.productColorOption.update({
                    where: { englishName: currentEnglishName },
                    data: input,
                    select: colorSelect,
                });
                if (currentEnglishName !== input.englishName) {
                    await transaction.productVariant.updateMany({
                        where: { colorKey: currentEnglishName },
                        data: { color: input.englishName, colorKey: input.englishName },
                    });
                }
                return toColorOption(updated);
            });
        }
        async deleteColor(englishName) {
            const result = await this.prisma.productColorOption.deleteMany({ where: { englishName } });
            return result.count === 1;
        }
    };
    return ProductOptionRepository = _classThis;
})();
export { ProductOptionRepository };
