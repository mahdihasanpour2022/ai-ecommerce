import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CategoryRepository } from '../src/catalog/category.repository.js';
import { ProductRepository } from '../src/catalog/product.repository.js';
void test('orders protected Category reads by newest creation time and UUID', async () => {
    let listOptions;
    let transactionOptions;
    const category = {
        findMany: (options) => {
            if (listOptions === undefined)
                listOptions = options;
            else
                transactionOptions = options;
            return Promise.resolve([]);
        },
    };
    const repository = new CategoryRepository({ category });
    await repository.list();
    await repository.listInTransaction({ category });
    const expected = [{ createdAt: 'desc' }, { id: 'desc' }];
    assert.deepEqual(listOptions.orderBy, expected);
    assert.deepEqual(transactionOptions.orderBy, expected);
});
void test('orders protected paginated Product reads by newest creation time and UUID', async () => {
    let findManyOptions;
    const repository = new ProductRepository({
        category: { count: () => Promise.resolve(1) },
        product: {
            count: () => Promise.resolve(0),
            findMany: (options) => {
                findManyOptions = options;
                return Promise.resolve([]);
            },
        },
    });
    await repository.list({ page: 2, pageSize: 15 });
    const options = findManyOptions;
    assert.equal(options.skip, 15);
    assert.equal(options.take, 15);
    assert.deepEqual(options.orderBy, [{ createdAt: 'desc' }, { id: 'desc' }]);
});
