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
import sharp from 'sharp';
import { ProductImageError } from './product-image.errors.js';
const MAX_BYTES = 409_599;
const MAX_DIMENSION = 8192;
const MAX_PIXELS = 25_000_000;
const TYPES = {
    'image/jpeg': { mediaType: 'JPEG', extension: 'jpg' },
    'image/png': { mediaType: 'PNG', extension: 'png' },
    'image/webp': { mediaType: 'WEBP', extension: 'webp' },
};
let ProductImageValidator = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ProductImageValidator = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            ProductImageValidator = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        // سقف حجم را برای هر مصرف‌کننده اعمال می‌کند و اعتبار واقعی محتوای تصویر را می‌سنجد.
        async validate(file, maxBytes = MAX_BYTES) {
            if (file.size !== file.buffer.length) {
                throw new ProductImageError('PRODUCT_IMAGE_CONTENT_INVALID');
            }
            if (file.buffer.length > maxBytes) {
                throw new ProductImageError('PRODUCT_IMAGE_TOO_LARGE');
            }
            if (file.buffer.length === 0) {
                throw new ProductImageError('PRODUCT_IMAGE_CONTENT_INVALID');
            }
            const expected = TYPES[file.mimetype];
            if (expected === undefined) {
                throw new ProductImageError('PRODUCT_IMAGE_TYPE_UNSUPPORTED');
            }
            const signature = detectAndValidateContainer(file.buffer);
            if (signature !== expected.mediaType) {
                throw new ProductImageError('PRODUCT_IMAGE_TYPE_UNSUPPORTED');
            }
            try {
                const metadata = await sharp(file.buffer, {
                    animated: true,
                    failOn: 'warning',
                    limitInputPixels: MAX_PIXELS,
                }).metadata();
                if (metadata.format !== expected.extension.replace('jpg', 'jpeg') ||
                    metadata.width === undefined ||
                    metadata.height === undefined ||
                    metadata.width < 1 ||
                    metadata.height < 1 ||
                    metadata.width > MAX_DIMENSION ||
                    metadata.height > MAX_DIMENSION ||
                    metadata.width * metadata.height > MAX_PIXELS) {
                    throw new ProductImageError('PRODUCT_IMAGE_DIMENSIONS_INVALID');
                }
                if ((metadata.pages ?? 1) !== 1) {
                    throw new ProductImageError('PRODUCT_IMAGE_CONTENT_INVALID');
                }
                await sharp(file.buffer, {
                    failOn: 'warning',
                    limitInputPixels: MAX_PIXELS,
                })
                    .raw()
                    .toBuffer();
                return {
                    bytes: file.buffer,
                    mediaType: expected.mediaType,
                    extension: expected.extension,
                    byteSize: file.buffer.length,
                    width: metadata.width,
                    height: metadata.height,
                };
            }
            catch (error) {
                if (error instanceof ProductImageError)
                    throw error;
                throw new ProductImageError('PRODUCT_IMAGE_CONTENT_INVALID');
            }
        }
    };
    return ProductImageValidator = _classThis;
})();
export { ProductImageValidator };
function detectAndValidateContainer(bytes) {
    if (bytes.length >= 8 &&
        bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
        validatePng(bytes);
        return 'PNG';
    }
    if (bytes.length >= 12 &&
        bytes.toString('ascii', 0, 4) === 'RIFF' &&
        bytes.toString('ascii', 8, 12) === 'WEBP') {
        validateWebp(bytes);
        return 'WEBP';
    }
    if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
        validateJpeg(bytes);
        return 'JPEG';
    }
    throw new ProductImageError('PRODUCT_IMAGE_TYPE_UNSUPPORTED');
}
function validatePng(bytes) {
    let offset = 8;
    let first = true;
    let ended = false;
    while (offset + 12 <= bytes.length) {
        const length = bytes.readUInt32BE(offset);
        const end = offset + 12 + length;
        if (end > bytes.length)
            invalidContent();
        const type = bytes.toString('ascii', offset + 4, offset + 8);
        if (first && type !== 'IHDR')
            invalidContent();
        if (type === 'acTL')
            invalidContent();
        if (type === 'IEND') {
            if (length !== 0 || end !== bytes.length)
                invalidContent();
            ended = true;
        }
        if (ended && end !== bytes.length)
            invalidContent();
        first = false;
        offset = end;
    }
    if (!ended || offset !== bytes.length)
        invalidContent();
}
function validateWebp(bytes) {
    if (bytes.readUInt32LE(4) + 8 !== bytes.length)
        invalidContent();
    let offset = 12;
    let hasImage = false;
    while (offset + 8 <= bytes.length) {
        const type = bytes.toString('ascii', offset, offset + 4);
        const length = bytes.readUInt32LE(offset + 4);
        const dataStart = offset + 8;
        const end = dataStart + length;
        const paddedEnd = end + (length % 2);
        if (paddedEnd > bytes.length)
            invalidContent();
        if (type === 'ANIM' || type === 'ANMF')
            invalidContent();
        if (type === 'VP8X' && length >= 1 && ((bytes[dataStart] ?? 0) & 0x02) !== 0) {
            invalidContent();
        }
        if (type === 'VP8 ' || type === 'VP8L' || type === 'VP8X')
            hasImage = true;
        offset = paddedEnd;
    }
    if (!hasImage || offset !== bytes.length)
        invalidContent();
}
function validateJpeg(bytes) {
    let offset = 2;
    let sawScan = false;
    while (offset < bytes.length) {
        if (bytes[offset] !== 0xff)
            invalidContent();
        while (bytes[offset] === 0xff)
            offset += 1;
        const marker = bytes[offset];
        if (marker === undefined || marker === 0x00 || marker === 0xd8)
            invalidContent();
        offset += 1;
        if (marker === 0xd9) {
            if (!sawScan || offset !== bytes.length)
                invalidContent();
            return;
        }
        if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01)
            invalidContent();
        if (offset + 2 > bytes.length)
            invalidContent();
        const length = bytes.readUInt16BE(offset);
        if (length < 2 || offset + length > bytes.length)
            invalidContent();
        offset += length;
        if (marker !== 0xda)
            continue;
        sawScan = true;
        while (offset < bytes.length) {
            if (bytes[offset] !== 0xff) {
                offset += 1;
                continue;
            }
            const markerStart = offset;
            while (bytes[offset] === 0xff)
                offset += 1;
            const scanMarker = bytes[offset];
            if (scanMarker === undefined)
                invalidContent();
            if (scanMarker === 0x00 || (scanMarker >= 0xd0 && scanMarker <= 0xd7)) {
                offset += 1;
                continue;
            }
            offset = markerStart;
            break;
        }
    }
    invalidContent();
}
function invalidContent() {
    throw new ProductImageError('PRODUCT_IMAGE_CONTENT_INVALID');
}
