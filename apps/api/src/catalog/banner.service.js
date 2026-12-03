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
import { BannerError } from './banner.errors.js';
import { BANNER_SELECT } from './banner.repository.js';
const BANNER_MAX_BYTES = 1_048_575;
let BannerService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var BannerService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            BannerService = _classThis = _classDescriptor.value;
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
        // فهرست بنرها را بدون افشای کلید داخلی ذخیره‌سازی ارائه می‌کند.
        async list() {
            return (await this.repository.list()).map(toBannerDto);
        }
        // تصویر معتبر را ابتدا پایدار و سپس رکورد بنر را اتمیک ایجاد می‌کند.
        async create(input) {
            await this.retryCleanup();
            const validated = await this.validator.validate(input.file, BANNER_MAX_BYTES);
            const prepared = await this.prepare(validated);
            try {
                const created = await this.repository.transaction((transaction) => transaction.banner.create({
                    data: { ...imageData(prepared.storageKey, validated), altText: input.alt },
                    select: BANNER_SELECT,
                }));
                return toBannerDto(created);
            }
            catch (error) {
                await this.compensate(prepared.storageKey);
                throw error;
            }
        }
        // تصویر جدید را جایگزین می‌کند و حذف فایل قبلی را با cleanup پایدار ادامه می‌دهد.
        async update(id, input) {
            await this.retryCleanup();
            if (input.file === undefined) {
                const updated = await this.repository.transaction(async (transaction) => {
                    const existing = await transaction.banner.findUnique({ where: { id }, select: { id: true } });
                    if (existing === null)
                        throw new BannerError('BANNER_NOT_FOUND');
                    return transaction.banner.update({
                        where: { id },
                        data: { altText: input.alt ?? null },
                        select: BANNER_SELECT,
                    });
                });
                return toBannerDto(updated);
            }
            const validated = await this.validator.validate(input.file, BANNER_MAX_BYTES);
            const prepared = await this.prepare(validated);
            let cleanup;
            try {
                const updated = await this.repository.transaction(async (transaction) => {
                    const existing = await transaction.banner.findUnique({ where: { id }, select: BANNER_SELECT });
                    if (existing === null)
                        throw new BannerError('BANNER_NOT_FOUND');
                    const cleanupRow = await transaction.bannerImageCleanup.create({
                        data: { storageKey: existing.storageKey },
                        select: { id: true },
                    });
                    cleanup = { id: cleanupRow.id, storageKey: existing.storageKey };
                    return transaction.banner.update({
                        where: { id },
                        data: {
                            ...imageData(prepared.storageKey, validated),
                            ...('alt' in input ? { altText: input.alt ?? null } : {}),
                        },
                        select: BANNER_SELECT,
                    });
                });
                if (cleanup !== undefined)
                    await this.finishCleanup(cleanup);
                return toBannerDto(updated);
            }
            catch (error) {
                await this.compensate(prepared.storageKey);
                throw error;
            }
        }
        // رکورد بنر را حذف و فایل متناظر را خارج از تراکنش پاک می‌کند.
        async delete(id) {
            await this.retryCleanup();
            const cleanup = await this.repository.transaction(async (transaction) => {
                const existing = await transaction.banner.findUnique({ where: { id }, select: BANNER_SELECT });
                if (existing === null)
                    throw new BannerError('BANNER_NOT_FOUND');
                const cleanupRow = await transaction.bannerImageCleanup.create({
                    data: { storageKey: existing.storageKey },
                    select: { id: true },
                });
                await transaction.banner.delete({ where: { id } });
                return { id: cleanupRow.id, storageKey: existing.storageKey };
            });
            await this.finishCleanup(cleanup);
        }
        // بایت‌های تصویر را همراه با کنترل سازگاری اندازه برای پاسخ خام فراهم می‌کند.
        async content(id) {
            const banner = await this.repository.content(id);
            if (banner === null)
                throw new BannerError('BANNER_NOT_FOUND');
            const bytes = await this.storage.read(banner.storageKey);
            if (bytes.length !== banner.byteSize)
                throw new Error('Banner Image byte size mismatch.');
            return { banner, bytes };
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
            for (const cleanup of await this.repository.pendingCleanups())
                await this.finishCleanup(cleanup);
        }
    };
    return BannerService = _classThis;
})();
export { BannerService };
// رکورد داخلی را به قرارداد امن پاسخ بنر تبدیل می‌کند.
function toBannerDto(row) {
    return {
        id: row.id,
        src: `/api/v1/catalog/banners/${row.id}/content`,
        alt: row.altText,
        mediaType: row.mediaType,
        byteSize: row.byteSize,
        width: row.width,
        height: row.height,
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
