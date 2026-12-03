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
const IMAGE_SELECT = {
    id: true,
    variantId: true,
    productId: true,
    storageKey: true,
    mediaType: true,
    byteSize: true,
    width: true,
    height: true,
    position: true,
    createdAt: true,
    updatedAt: true,
};
let ProductImageRepository = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductImageRepository = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductImageRepository = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        transaction(work) {
            return this.prisma.$transaction(work, { maxWait: 5000, timeout: 10000 });
        }
        async lockProduct(transaction, productId) {
            const rows = await transaction.$queryRaw `
      SELECT id::text AS id, status::text AS status, image_version AS "imageVersion"
      FROM products
      WHERE id = ${productId}::uuid
      FOR UPDATE
    `;
            return rows[0];
        }
        async imageOwner(transaction, imageId) {
            const image = await transaction.productImage.findUnique({
                where: { id: imageId },
                select: { productId: true },
            });
            return image?.productId;
        }
        images(transaction, productId) {
            return transaction.productImage.findMany({
                where: { productId },
                select: IMAGE_SELECT,
                orderBy: { position: 'asc' },
            });
        }
        createImage(transaction, data) {
            return transaction.productImage.create({ data, select: IMAGE_SELECT });
        }
        incrementVersion(transaction, productId) {
            return transaction.product.update({
                where: { id: productId },
                data: { imageVersion: { increment: 1 } },
                select: { imageVersion: true },
            });
        }
        async deferOrderConstraint(transaction) {
            await transaction.$executeRawUnsafe('SET CONSTRAINTS product_images_product_id_position_key DEFERRED');
        }
        async setPosition(transaction, imageId, position) {
            await transaction.productImage.update({ where: { id: imageId }, data: { position } });
        }
        async deleteImage(transaction, imageId) {
            await transaction.productImage.delete({ where: { id: imageId } });
        }
        async compactPositions(transaction, productId, removedPosition) {
            const remaining = await transaction.productImage.findMany({
                where: { productId, position: { gt: removedPosition } },
                select: { id: true, position: true },
                orderBy: { position: 'asc' },
            });
            for (const image of remaining) {
                await transaction.productImage.update({
                    where: { id: image.id },
                    data: { position: image.position - 1 },
                });
            }
        }
        createCleanup(transaction, storageKey) {
            return transaction.productImageCleanup.create({
                data: { storageKey },
                select: { id: true },
            });
        }
        createCleanupOutside(storageKey) {
            return this.prisma.productImageCleanup.create({
                data: { storageKey },
                select: { id: true },
            });
        }
        deleteCleanup(id) {
            return this.prisma.productImageCleanup.deleteMany({ where: { id } });
        }
        markCleanupFailure(id) {
            return this.prisma.productImageCleanup.updateMany({
                where: { id },
                data: {
                    attemptCount: { increment: 1 },
                    lastAttemptAt: new Date(),
                    lastFailureCode: 'STORAGE_UNAVAILABLE',
                },
            });
        }
        pendingCleanups() {
            return this.prisma.productImageCleanup.findMany({
                orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
                take: 10,
                select: { id: true, storageKey: true },
            });
        }
        content(imageId, publicOnly) {
            return this.prisma.productImage.findFirst({
                where: {
                    id: imageId,
                    ...(publicOnly ? { product: { status: 'ACTIVE' } } : {}),
                },
                select: IMAGE_SELECT,
            });
        }
    };
    return ProductImageRepository = _classThis;
})();
export { ProductImageRepository };
