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
import { CATEGORY_SELECT } from './category.repository.js';
import { CategoryError, mapCategoryPersistenceError, } from './category.errors.js';
let CategoryService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var CategoryService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            CategoryService = _classThis = _classDescriptor.value;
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
        async list() {
            return buildCategoryTree(await this.repository.list());
        }
        async create(input) {
            await this.retryCleanup();
            const validated = await this.validator.validate(input.file);
            const prepared = await this.prepare(validated);
            try {
                return await this.runMutation('create', async () => this.repository.transaction(async (transaction) => {
                    const categories = await this.repository.listInTransaction(transaction);
                    if (categories.length >= 1000)
                        throw new CategoryError('CATEGORY_LIMIT_REACHED');
                    const level = this.validateParent(categories, input.parentId, undefined, 1);
                    this.assertSiblingAvailable(categories, input.parentId, input.nameKey);
                    const created = await transaction.category.create({
                        data: {
                            name: input.name,
                            nameKey: input.nameKey,
                            parentId: input.parentId,
                            image: {
                                create: imageData(prepared.storageKey, validated),
                            },
                        },
                        select: CATEGORY_SELECT,
                    });
                    return toCategoryDto(created, level);
                }));
            }
            catch (error) {
                await this.compensate(prepared.storageKey);
                throw error;
            }
        }
        async update(id, input) {
            await this.retryCleanup();
            const validated = input.file === undefined ? undefined : await this.validator.validate(input.file);
            const prepared = validated === undefined ? undefined : await this.prepare(validated);
            let cleanup;
            try {
                const result = await this.runMutation('update', async () => this.repository.transaction(async (transaction) => {
                    const categories = await this.repository.listInTransaction(transaction);
                    const existing = categories.find((category) => category.id === id);
                    if (existing === undefined)
                        throw new CategoryError('CATEGORY_NOT_FOUND');
                    if (existing.image === null && prepared === undefined) {
                        throw new CategoryError('CATEGORY_IMAGE_REQUIRED', ['file']);
                    }
                    const parentId = input.parentId === undefined ? existing.parentId : input.parentId;
                    const nameKey = input.nameKey ?? existing.nameKey;
                    const subtreeHeight = categorySubtreeHeight(categories, id);
                    const level = this.validateParent(categories, parentId, id, subtreeHeight);
                    this.assertSiblingAvailable(categories, parentId, nameKey, id);
                    if (prepared !== undefined && validated !== undefined) {
                        if (existing.image !== null) {
                            const cleanupRow = await transaction.categoryImageCleanup.create({
                                data: { storageKey: existing.image.storageKey },
                                select: { id: true },
                            });
                            cleanup = { id: cleanupRow.id, storageKey: existing.image.storageKey };
                            await transaction.categoryImage.delete({ where: { id: existing.image.id } });
                        }
                        await transaction.categoryImage.create({
                            data: { categoryId: id, ...imageData(prepared.storageKey, validated) },
                        });
                    }
                    const updated = await transaction.category.update({
                        where: { id },
                        data: {
                            ...(input.name === undefined ? {} : { name: input.name, nameKey: input.nameKey }),
                            ...(input.parentId === undefined ? {} : { parentId: input.parentId }),
                        },
                        select: CATEGORY_SELECT,
                    });
                    return toCategoryDto(updated, level);
                }));
                if (cleanup !== undefined)
                    await this.finishCleanup(cleanup);
                return result;
            }
            catch (error) {
                if (prepared !== undefined)
                    await this.compensate(prepared.storageKey);
                throw error;
            }
        }
        async delete(id) {
            await this.retryCleanup();
            const cleanup = await this.runMutation('delete', async () => this.repository.transaction(async (transaction) => {
                const categories = await this.repository.listInTransaction(transaction);
                if (!categories.some((category) => category.id === id)) {
                    throw new CategoryError('CATEGORY_NOT_FOUND');
                }
                if (categories.some((category) => category.parentId === id) ||
                    (await transaction.product.count({ where: { categoryId: id } })) > 0) {
                    throw new CategoryError('CATEGORY_NOT_EMPTY');
                }
                const existing = categories.find((category) => category.id === id);
                let imageCleanup;
                if (existing?.image !== null && existing?.image !== undefined) {
                    const cleanupRow = await transaction.categoryImageCleanup.create({
                        data: { storageKey: existing.image.storageKey },
                        select: { id: true },
                    });
                    imageCleanup = { id: cleanupRow.id, storageKey: existing.image.storageKey };
                    await transaction.categoryImage.delete({ where: { id: existing.image.id } });
                }
                await transaction.category.delete({ where: { id } });
                return imageCleanup;
            }));
            if (cleanup !== undefined)
                await this.finishCleanup(cleanup);
        }
        async content(imageId) {
            const image = await this.repository.content(imageId);
            if (image === null)
                throw new CategoryError('CATEGORY_IMAGE_NOT_FOUND');
            const bytes = await this.storage.read(image.storageKey);
            if (bytes.length !== image.byteSize)
                throw new Error('Category Image byte size mismatch.');
            return { image, bytes };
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
            for (const cleanup of await this.repository.pendingCleanups()) {
                await this.finishCleanup(cleanup);
            }
        }
        validateParent(categories, parentId, categoryId, subtreeHeight) {
            if (parentId === null)
                return 1;
            if (parentId === categoryId)
                throw new CategoryError('CATEGORY_MOVE_INVALID');
            const parent = categories.find((category) => category.id === parentId);
            if (parent === undefined)
                throw new CategoryError('CATEGORY_NOT_FOUND');
            if (categoryId !== undefined && categoryDescendants(categories, categoryId).has(parentId)) {
                throw new CategoryError('CATEGORY_MOVE_INVALID');
            }
            const level = categoryLevel(categories, parentId) + 1;
            if (level + subtreeHeight - 1 > 6)
                throw new CategoryError('CATEGORY_MOVE_INVALID');
            return level;
        }
        assertSiblingAvailable(categories, parentId, nameKey, excludedId) {
            if (categories.some((category) => category.id !== excludedId &&
                category.parentId === parentId &&
                category.nameKey === nameKey)) {
                throw new CategoryError('CATEGORY_NAME_CONFLICT');
            }
        }
        async runMutation(operation, work) {
            try {
                return await work();
            }
            catch (error) {
                if (error instanceof CategoryError)
                    throw error;
                const mapped = mapCategoryPersistenceError(error, operation);
                if (mapped !== undefined)
                    throw mapped;
                throw error;
            }
        }
    };
    return CategoryService = _classThis;
})();
export { CategoryService };
export function buildCategoryTree(rows) {
    const nodes = new Map();
    for (const row of rows)
        nodes.set(row.id, toCategoryDto(row, categoryLevel(rows, row.id)));
    const roots = [];
    for (const row of rows) {
        const node = nodes.get(row.id);
        if (node === undefined)
            continue;
        if (row.parentId === null)
            roots.push(node);
        else
            nodes.get(row.parentId)?.children.push(node);
    }
    return roots;
}
function toCategoryDto(row, level) {
    return {
        id: row.id,
        name: row.name,
        parentId: row.parentId,
        level,
        image: row.image === null
            ? null
            : {
                id: row.image.id,
                mediaType: row.image.mediaType,
                byteSize: row.image.byteSize,
                width: row.image.width,
                height: row.image.height,
            },
        children: [],
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
    };
}
function imageData(storageKey, image) {
    return {
        storageKey,
        mediaType: image.mediaType,
        byteSize: image.byteSize,
        width: image.width,
        height: image.height,
    };
}
function categoryLevel(rows, id) {
    const byId = new Map(rows.map((row) => [row.id, row]));
    const visited = new Set();
    let current = byId.get(id);
    let level = 0;
    while (current !== undefined) {
        if (visited.has(current.id))
            throw new Error('Persisted Category cycle detected.');
        visited.add(current.id);
        level += 1;
        current = current.parentId === null ? undefined : byId.get(current.parentId);
    }
    return level;
}
function categoryDescendants(rows, id) {
    const descendants = new Set();
    const pending = [id];
    while (pending.length > 0) {
        const parentId = pending.pop();
        for (const row of rows) {
            if (row.parentId === parentId && !descendants.has(row.id)) {
                descendants.add(row.id);
                pending.push(row.id);
            }
        }
    }
    return descendants;
}
function categorySubtreeHeight(rows, id) {
    let maximum = 1;
    const pending = [{ id, depth: 1 }];
    while (pending.length > 0) {
        const current = pending.pop();
        if (current === undefined)
            continue;
        maximum = Math.max(maximum, current.depth);
        for (const row of rows) {
            if (row.parentId === current.id)
                pending.push({ id: row.id, depth: current.depth + 1 });
        }
    }
    return maximum;
}
