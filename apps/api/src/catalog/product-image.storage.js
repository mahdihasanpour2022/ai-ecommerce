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
import { randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, realpath, rename, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { ProductImageError } from './product-image.errors.js';
let ProductImageStorage = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductImageStorage = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductImageStorage = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        environment;
        constructor(environment) {
            this.environment = environment;
        }
        async prepare(bytes, extension) {
            const root = await this.ensureRoot();
            const id = randomUUID();
            const storageKey = `objects/${id}.${extension}`;
            const stagingKey = `.staging/${id}.tmp`;
            try {
                await writeFile(this.pathFor(root, stagingKey), bytes, { flag: 'wx' });
                return { storageKey, stagingKey };
            }
            catch {
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
        }
        async promote(prepared) {
            const root = await this.ensureRoot();
            try {
                await lstat(this.pathFor(root, prepared.storageKey)).then(() => Promise.reject(new Error('target exists')), () => undefined);
                await rename(this.pathFor(root, prepared.stagingKey), this.pathFor(root, prepared.storageKey));
            }
            catch {
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
        }
        async discard(key) {
            const root = await this.ensureRoot();
            const target = this.pathFor(root, key);
            try {
                const stat = await lstat(target);
                if (stat.isSymbolicLink() || !stat.isFile())
                    throw new Error('unsafe object');
                await unlink(target);
            }
            catch (error) {
                if (isMissing(error))
                    return;
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
        }
        async read(storageKey) {
            const root = await this.ensureRoot();
            const target = this.pathFor(root, storageKey);
            try {
                const stat = await lstat(target);
                if (stat.isSymbolicLink() || !stat.isFile())
                    throw new Error('unsafe object');
                return await readFile(target);
            }
            catch {
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
        }
        async ensureRoot() {
            const configured = this.environment.productImages.localStorageRoot;
            if (configured === null) {
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
            try {
                await mkdir(configured, { recursive: true });
                const rootStat = await lstat(configured);
                if (rootStat.isSymbolicLink() || !rootStat.isDirectory())
                    throw new Error('unsafe root');
                const root = await realpath(configured);
                for (const child of ['.staging', 'objects']) {
                    const directory = join(root, child);
                    await mkdir(directory, { recursive: true });
                    const stat = await lstat(directory);
                    if (stat.isSymbolicLink() || !stat.isDirectory())
                        throw new Error('unsafe directory');
                    if ((await realpath(directory)) !== directory)
                        throw new Error('escaped directory');
                }
                return root;
            }
            catch (error) {
                if (error instanceof ProductImageError)
                    throw error;
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
        }
        pathFor(root, key) {
            if (!/^(?:objects\/[0-9a-f-]+\.(?:jpg|png|webp)|\.staging\/[0-9a-f-]+\.tmp)$/u.test(key)) {
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
            const target = resolve(root, ...key.split('/'));
            const pathRelative = relative(root, target);
            if (pathRelative.length === 0 ||
                pathRelative.startsWith(`..${sep}`) ||
                isAbsolute(pathRelative)) {
                throw new ProductImageError('PRODUCT_IMAGE_STORAGE_UNAVAILABLE');
            }
            return target;
        }
    };
    return ProductImageStorage = _classThis;
})();
export { ProductImageStorage };
function isMissing(error) {
    return (typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ENOENT');
}
