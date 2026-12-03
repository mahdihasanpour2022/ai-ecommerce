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
import { ProductImageError } from './product-image.errors.js';
let ProductImageService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductImageService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductImageService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        repository;
        storage;
        validator;
        constructor(repository, storage, validator) {
            this.repository = repository;
            this.storage = storage;
            this.validator = validator;
        }
        async upload(productId, input) {
            await this.retryCleanup();
            const validated = await this.validator.validate(input.file);
            const prepared = await this.prepare(validated);
            try {
                return await this.repository.transaction(async (transaction) => {
                    const product = await this.requiredProduct(transaction, productId);
                    assertMutable(product.status);
                    assertVersion(product.imageVersion, input.imageVersion);
                    const images = await this.repository.images(transaction, productId);
                    if (images.length >= 9)
                        throw new ProductImageError('PRODUCT_IMAGE_LIMIT_REACHED');
                    // هر واریانت فقط یک تصویر متعلق به همان محصول دریافت می‌کند.
                    if (input.variantId !== undefined) {
                        const variant = await transaction.productVariant.findFirst({
                            where: { id: input.variantId, productId },
                            select: { id: true },
                        });
                        if (variant === null || images.some((image) => image.variantId === input.variantId)) {
                            throw new ProductImageError('VALIDATION_FAILED');
                        }
                    }
                    await this.repository.createImage(transaction, {
                        productId,
                        ...(input.variantId === undefined ? {} : { variantId: input.variantId }),
                        storageKey: prepared.storageKey,
                        mediaType: validated.mediaType,
                        byteSize: validated.byteSize,
                        width: validated.width,
                        height: validated.height,
                        position: images.length,
                    });
                    await this.repository.incrementVersion(transaction, productId);
                    return collection(product.imageVersion + 1, await this.repository.images(transaction, productId));
                });
            }
            catch (error) {
                await this.compensate(prepared.storageKey);
                throw error;
            }
        }
        async reorder(productId, input) {
            await this.retryCleanup();
            return this.repository.transaction(async (transaction) => {
                const product = await this.requiredProduct(transaction, productId);
                assertMutable(product.status);
                assertVersion(product.imageVersion, input.imageVersion);
                const images = await this.repository.images(transaction, productId);
                if (!sameMembership(images, input.imageIds)) {
                    throw new ProductImageError('PRODUCT_IMAGE_ORDER_CONFLICT');
                }
                await this.repository.deferOrderConstraint(transaction);
                for (const [position, id] of input.imageIds.entries()) {
                    await this.repository.setPosition(transaction, id, position);
                }
                await this.repository.incrementVersion(transaction, productId);
                return collection(product.imageVersion + 1, await this.repository.images(transaction, productId));
            });
        }
        async replace(imageId, input) {
            await this.retryCleanup();
            const validated = await this.validator.validate(input.file);
            const prepared = await this.prepare(validated);
            let cleanup;
            try {
                const result = await this.repository.transaction(async (transaction) => {
                    const productId = await this.repository.imageOwner(transaction, imageId);
                    if (productId === undefined)
                        throw new ProductImageError('PRODUCT_IMAGE_NOT_FOUND');
                    const product = await this.requiredProduct(transaction, productId);
                    assertMutable(product.status);
                    assertVersion(product.imageVersion, input.imageVersion);
                    const images = await this.repository.images(transaction, productId);
                    const existing = images.find((image) => image.id === imageId);
                    if (existing === undefined)
                        throw new ProductImageError('PRODUCT_IMAGE_NOT_FOUND');
                    await this.repository.deferOrderConstraint(transaction);
                    const cleanupRow = await this.repository.createCleanup(transaction, existing.storageKey);
                    cleanup = { id: cleanupRow.id, storageKey: existing.storageKey };
                    await this.repository.deleteImage(transaction, imageId);
                    await this.repository.createImage(transaction, {
                        productId,
                        ...(existing.variantId === null ? {} : { variantId: existing.variantId }),
                        storageKey: prepared.storageKey,
                        mediaType: validated.mediaType,
                        byteSize: validated.byteSize,
                        width: validated.width,
                        height: validated.height,
                        position: existing.position,
                    });
                    await this.repository.incrementVersion(transaction, productId);
                    return collection(product.imageVersion + 1, await this.repository.images(transaction, productId));
                });
                if (cleanup !== undefined)
                    await this.finishCleanup(cleanup);
                return result;
            }
            catch (error) {
                await this.compensate(prepared.storageKey);
                throw error;
            }
        }
        async remove(imageId, imageVersion) {
            await this.retryCleanup();
            const cleanup = await this.repository.transaction(async (transaction) => {
                const productId = await this.repository.imageOwner(transaction, imageId);
                if (productId === undefined)
                    throw new ProductImageError('PRODUCT_IMAGE_NOT_FOUND');
                const product = await this.requiredProduct(transaction, productId);
                assertMutable(product.status);
                assertVersion(product.imageVersion, imageVersion);
                const images = await this.repository.images(transaction, productId);
                const existing = images.find((image) => image.id === imageId);
                if (existing === undefined)
                    throw new ProductImageError('PRODUCT_IMAGE_NOT_FOUND');
                if (product.status === 'ACTIVE' && existing.variantId !== null) {
                    throw new ProductImageError('PRODUCT_VARIANT_IMAGE_REQUIRED');
                }
                await this.repository.deferOrderConstraint(transaction);
                const cleanupRow = await this.repository.createCleanup(transaction, existing.storageKey);
                await this.repository.deleteImage(transaction, imageId);
                await this.repository.compactPositions(transaction, productId, existing.position);
                await this.repository.incrementVersion(transaction, productId);
                return { id: cleanupRow.id, storageKey: existing.storageKey };
            });
            await this.finishCleanup(cleanup);
        }
        async content(imageId, publicOnly) {
            const image = await this.repository.content(imageId, publicOnly);
            if (image === null)
                throw new ProductImageError('PRODUCT_IMAGE_NOT_FOUND');
            const bytes = await this.storage.read(image.storageKey);
            if (bytes.length !== image.byteSize) {
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
            return {
                content: {
                    id: image.id,
                    storageKey: image.storageKey,
                    mediaType: image.mediaType,
                    byteSize: image.byteSize,
                },
                bytes,
            };
        }
        async requiredProduct(transaction, productId) {
            const product = await this.repository.lockProduct(transaction, productId);
            if (product === undefined)
                throw new ProductImageError('PRODUCT_NOT_FOUND');
            return product;
        }
        async prepare(validated) {
            const prepared = await this.storage.prepare(validated.bytes, validated.extension);
            try {
                await this.storage.promote(prepared);
                return prepared;
            }
            catch (error) {
                await this.storage.discard(prepared.stagingKey).catch(() => undefined);
                throw error;
            }
        }
        async compensate(storageKey) {
            try {
                await this.storage.discard(storageKey);
            }
            catch {
                await this.repository.createCleanupOutside(storageKey).catch(() => undefined);
            }
        }
        async finishCleanup(cleanup) {
            try {
                await this.storage.discard(cleanup.storageKey);
                await this.repository.deleteCleanup(cleanup.id);
            }
            catch {
                await this.repository.markCleanupFailure(cleanup.id).catch(() => undefined);
            }
        }
        async retryCleanup() {
            const pending = await this.repository.pendingCleanups();
            for (const cleanup of pending)
                await this.finishCleanup(cleanup);
        }
    };
    return ProductImageService = _classThis;
})();
export { ProductImageService };
function assertMutable(status) {
    if (status === 'ARCHIVED')
        throw new ProductImageError('PRODUCT_LIFECYCLE_CONFLICT');
}
function assertVersion(actual, expected) {
    if (actual !== expected)
        throw new ProductImageError('PRODUCT_IMAGE_ORDER_CONFLICT');
}
function sameMembership(images, ids) {
    return (images.length === ids.length &&
        new Set(ids).size === ids.length &&
        images.every((image) => ids.includes(image.id)));
}
function collection(imageVersion, images) {
    return {
        imageVersion,
        images: images.map((image) => ({
            id: image.id,
            variantId: image.variantId,
            mediaType: image.mediaType,
            byteSize: image.byteSize,
            width: image.width,
            height: image.height,
            position: image.position,
            createdAt: image.createdAt.toISOString(),
            updatedAt: image.updatedAt.toISOString(),
        })),
    };
}
