import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, test } from 'node:test';
import { parseCreateProductRequest, parseProductListQuery, parseUpdateProductRequest, parseUpdateVariantRequest, } from '../src/catalog/product.dto.js';
import { ProductError } from '../src/catalog/product.errors.js';
import { generateVariantSku } from '../src/catalog/product.service.js';
function expectCode(work, code) {
    assert.throws(work, (error) => error instanceof ProductError && error.code === code);
}
void describe('Product and Variant contract parsing', () => {
    void test('generates opaque unique SKU values for initial Product variants', () => {
        const first = generateVariantSku();
        const second = generateVariantSku();
        assert.match(first, /^SKU-[0-9A-F]{32}$/u);
        assert.match(second, /^SKU-[0-9A-F]{32}$/u);
        assert.notEqual(first, second);
    });
    void test('normalizes Product text, labels, and canonical numeric values', () => {
        const categoryId = randomUUID();
        const parsed = parseCreateProductRequest({
            name: '  پیراهن   نخی  ',
            description: '  توضیح خط اول\r\nتوضیح خط دوم  ',
            tag: ' Featured_Product ',
            originalPriceRial: 120_000,
            discountPercent: 15,
            categoryId,
            variants: [
                {
                    size: '  Ｍ ',
                    color: '  مشکی  ',
                    onHandQuantity: 5,
                },
            ],
            specifications: [
                { title: '  جنس   پارچه ', description: ' نخ   پنبه ' },
                { title: 'نوع یقه', description: ' گرد ' },
            ],
            mainSpecs: [{ title: 'جنس پارچه', description: 'نخ پنبه' }],
        });
        assert.equal(parsed.name, 'پیراهن نخی');
        assert.equal(parsed.description, 'توضیح خط اول\nتوضیح خط دوم');
        assert.equal(parsed.tag, 'featured_product');
        assert.equal(parsed.variants[0]?.size, 'M');
        assert.equal(parsed.variants[0]?.isActive, true);
        assert.equal(parsed.variants[0]?.onHandQuantity, 5);
        assert.equal(parsed.originalPriceRial, 120000n);
        assert.equal(parsed.discountPercent, 15);
        assert.deepEqual(parsed.specifications, { 'جنس پارچه': 'نخ پنبه', 'نوع یقه': 'گرد' });
        assert.deepEqual(parsed.mainSpecs, { 'جنس پارچه': 'نخ پنبه' });
    });
    void test('rejects malformed, unsafe, excessive, or inconsistent Product specifications', () => {
        const categoryId = randomUUID();
        const base = {
            name: 'Product',
            originalPriceRial: 1000,
            discountPercent: 0,
            categoryId,
            variants: [{ size: 'M', color: 'Black', onHandQuantity: 1 }],
        };
        const cleared = parseUpdateProductRequest({ specifications: [], mainSpecs: [] });
        assert.deepEqual(cleared.specifications, {});
        assert.deepEqual(cleared.mainSpecs, {});
        for (const specifications of [
            { title: 'Material', description: 'Cotton' },
            [{ Material: 'Cotton' }],
            [{ title: 'Material', description: 'Cotton', extra: 'value' }],
        ]) {
            expectCode(() => parseCreateProductRequest({ ...base, specifications }), 'VALIDATION_FAILED');
        }
        expectCode(() => parseCreateProductRequest({
            ...base,
            specifications: [{ title: 'Material', description: { value: 'Cotton' } }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            ...base,
            specifications: Array.from({ length: 31 }, (_, index) => ({
                title: `key-${index}`,
                description: 'value',
            })),
        }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            ...base,
            specifications: [
                { title: 'A', description: '1' },
                { title: 'B', description: '2' },
                { title: 'C', description: '3' },
                { title: 'D', description: '4' },
            ],
            mainSpecs: [
                { title: 'A', description: '1' },
                { title: 'B', description: '2' },
                { title: 'C', description: '3' },
                { title: 'D', description: '4' },
            ],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            ...base,
            specifications: [{ title: 'Material', description: 'Cotton' }],
            mainSpecs: [{ title: 'Material', description: 'Linen' }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseUpdateProductRequest({
            specifications: [{ title: 'Material', description: 'javascript:alert(1)' }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseUpdateProductRequest({
            specifications: [
                { title: ' Key ', description: 'one' },
                { title: 'Key', description: 'two' },
            ],
        }), 'VALIDATION_FAILED');
    });
    void test('parses only bounded allowlisted Product list query values', () => {
        assert.deepEqual(parseProductListQuery({}), { page: 1, pageSize: 25 });
        assert.deepEqual(parseProductListQuery({ page: '2', pageSize: '100', status: 'ACTIVE' }), {
            page: 2,
            pageSize: 100,
            status: 'ACTIVE',
        });
        assert.deepEqual(parseProductListQuery({
            name: '  Cotton   Shirt ',
            tags: [' Featured_Product ', 'seasonal_sale', 'featured_product'],
            size: '  Ｍ ',
            color: ' Black ',
            availability: 'IN_STOCK',
            createdFrom: '2026-09-01T08:15:20.000Z',
            createdTo: '2026-09-20T18:30:40.000Z',
            minimumPriceRial: '1000',
            maximumPriceRial: '2000',
            maximumDiscountPercent: '25',
        }), {
            page: 1,
            pageSize: 25,
            name: 'Cotton Shirt',
            tags: ['featured_product', 'seasonal_sale'],
            sizeKey: 'm',
            colorKey: 'black',
            availability: 'IN_STOCK',
            createdFrom: new Date('2026-09-01T08:15:20.000Z'),
            createdToExclusive: new Date('2026-09-20T18:30:41.000Z'),
            minimumPriceRial: 1000n,
            maximumPriceRial: 2000n,
            maximumDiscountPercent: 25,
        });
        expectCode(() => parseProductListQuery({ pageSize: '101' }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ page: '01' }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ tags: ['valid_tag', 'not-valid'] }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ tags: Array.from({ length: 51 }, () => 'valid_tag') }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ page: '2147483648' }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ maximumDiscountPercent: '101' }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ maximumDiscountPercent: '-1' }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ sort: 'name' }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({
            createdFrom: '2026-09-21T00:00:00.000Z',
            createdTo: '2026-09-20T23:59:59.000Z',
        }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ createdFrom: '2026-09-20' }), 'VALIDATION_FAILED');
        expectCode(() => parseProductListQuery({ minimumPriceRial: '2000', maximumPriceRial: '1000' }), 'VALIDATION_FAILED');
    });
    void test('rejects ambiguous nullable fields, unsafe prices, markup, and empty patches', () => {
        const categoryId = randomUUID();
        expectCode(() => parseCreateProductRequest({
            name: 'Product',
            description: '<b>markup</b>',
            originalPriceRial: 1000,
            discountPercent: 0,
            categoryId,
            variants: [{ onHandQuantity: 1 }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            name: 'Product',
            description: 'a'.repeat(201),
            originalPriceRial: 1000,
            discountPercent: 0,
            categoryId,
            variants: [{ onHandQuantity: 1 }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            name: 'Product',
            originalPriceRial: 1000,
            discountPercent: 0,
            categoryId,
            variants: [{ size: '', onHandQuantity: 1 }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            name: 'Product',
            originalPriceRial: 1001,
            discountPercent: 0,
            categoryId,
            variants: [{ onHandQuantity: 1 }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseUpdateProductRequest({}), 'VALIDATION_FAILED');
        expectCode(() => parseUpdateProductRequest({ tag: 'my|_amazing' }), 'VALIDATION_FAILED');
        expectCode(() => parseUpdateProductRequest({ discountPercent: 101 }), 'VALIDATION_FAILED');
        expectCode(() => parseUpdateVariantRequest({ onHandQuantity: 2 }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            name: 'Product',
            originalPriceRial: 1000,
            discountPercent: 0,
            categoryId,
            variants: [{ sku: 'CLIENT-SKU', onHandQuantity: 1 }],
        }), 'VALIDATION_FAILED');
        expectCode(() => parseCreateProductRequest({
            name: 'Product',
            originalPriceRial: 1000,
            discountPercent: 0,
            categoryId,
            variants: [{ onHandQuantity: 0 }],
        }), 'VALIDATION_FAILED');
    });
});
