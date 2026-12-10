import assert from 'node:assert/strict';
import { randomInt, randomUUID } from 'node:crypto';
import { after, before, beforeEach, describe, test } from 'node:test';

import { Test, type TestingModule } from '@nestjs/testing';

import { AppModule } from '../src/app.module.js';
import type { CreateCustomerAddressInput } from '../src/customer-address/customer-address.dto.js';
import { CustomerAddressError } from '../src/customer-address/customer-address.errors.js';
import { CustomerAddressService } from '../src/customer-address/customer-address.service.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestEnvironment } from './test-environment.js';

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

void describe(
  'Customer address persistence contracts',
  { skip: testDatabaseUrl === undefined, concurrency: 1 },
  () => {
    let moduleRef: TestingModule;
    let prisma: PrismaService;
    let addresses: CustomerAddressService;
    let provinceId: string;
    let otherProvinceId: string;
    let cityId: string;
    const customerIds = new Set<string>();
    const locationIds = new Set<string>();

    // داده‌های ساخته‌شده در هر سناریو را با رعایت ترتیب روابط پاک می‌کند.
    async function cleanup(): Promise<void> {
      if (customerIds.size > 0) {
        const ids = [...customerIds];
        await prisma.customerAddress.deleteMany({ where: { customerId: { in: ids } } });
        await prisma.customer.deleteMany({ where: { id: { in: ids } } });
        customerIds.clear();
      }
      if (locationIds.size > 0) {
        const ids = [...locationIds];
        await prisma.city.deleteMany({ where: { id: { in: ids } } });
        await prisma.province.deleteMany({ where: { id: { in: ids } } });
        locationIds.clear();
      }
    }

    // استان‌ها و شهر مستقل هر تست را برای بررسی دقیق رابطه جغرافیایی می‌سازد.
    async function createLocations(): Promise<void> {
      provinceId = randomUUID();
      otherProvinceId = randomUUID();
      cityId = randomUUID();
      locationIds.add(provinceId).add(otherProvinceId).add(cityId);
      await prisma.province.createMany({
        data: [
          { id: provinceId, name: `استان ${provinceId}` },
          { id: otherProvinceId, name: `استان ${otherProvinceId}` },
        ],
      });
      await prisma.city.create({
        data: { id: cityId, provinceId, name: `شهر ${cityId}` },
      });
    }

    // مشتری ایزوله را با شماره یکتا برای آزمون مرز مالکیت می‌سازد.
    async function createCustomer(): Promise<string> {
      const suffix = randomInt(100_000_000, 1_000_000_000);
      const customer = await prisma.customer.create({
        data: { mobile: `+989${suffix}`, firstName: 'علی', lastName: 'احمدی' },
        select: { id: true },
      });
      customerIds.add(customer.id);
      return customer.id;
    }

    // payload معتبر را با عنوان یکتا می‌سازد تا ثبت‌های هم‌زمان قابل تمایز بمانند.
    function input(title: string, selectedProvinceId = provinceId): CreateCustomerAddressInput {
      return {
        title,
        provinceId: selectedProvinceId,
        cityId,
        addressLine: 'خیابان ولیعصر، کوچه بهار',
        plaque: '۱۲',
        postalCode: '1234567890',
      };
    }

    // خطای دامنه را بدون وابستگی به متن پیام با code پایدار می‌سنجد.
    async function assertAddressError(
      work: Promise<unknown>,
      code:
        | 'ADDRESS_LIMIT_REACHED'
        | 'ADDRESS_NOT_FOUND'
        | 'DEFAULT_ADDRESS_CANNOT_BE_DELETED'
        | 'LOCATION_MISMATCH',
    ): Promise<void> {
      await assert.rejects(work, (error: unknown) => {
        assert.ok(error instanceof CustomerAddressError);
        assert.equal(error.code, code);
        return true;
      });
    }

    void before(async () => {
      const environment = createTestEnvironment('test', { DATABASE_URL: testDatabaseUrl });
      moduleRef = await Test.createTestingModule({
        imports: [AppModule.forRoot(environment)],
      }).compile();
      await moduleRef.init();
      prisma = moduleRef.get(PrismaService);
      addresses = moduleRef.get(CustomerAddressService);
    });

    void beforeEach(async () => {
      await cleanup();
      await createLocations();
    });

    void after(async () => {
      await cleanup();
      await moduleRef.close();
    });

    void test('آدرس را در خواندن، ویرایش و حذف به مالک محدود می‌کند', async () => {
      const ownerId = await createCustomer();
      const otherCustomerId = await createCustomer();
      const created = await addresses.create(ownerId, input('خانه'));

      assert.deepEqual(await addresses.list(otherCustomerId), []);
      await assertAddressError(
        addresses.update(otherCustomerId, created.id, { title: 'محل کار' }),
        'ADDRESS_NOT_FOUND',
      );
      await assertAddressError(
        addresses.remove(otherCustomerId, created.id),
        'ADDRESS_NOT_FOUND',
      );
      await assertAddressError(
        addresses.setDefault(otherCustomerId, created.id),
        'ADDRESS_NOT_FOUND',
      );
      assert.equal((await addresses.list(ownerId))[0]?.title, 'خانه');
    });

    void test('فقط یک آدرس را پیش‌فرض نگه می‌دارد و حذف آن را رد می‌کند', async () => {
      const customerId = await createCustomer();
      const first = await addresses.create(customerId, input('خانه'));
      const second = await addresses.create(customerId, input('محل کار'));

      assert.equal(first.isDefault, true);
      assert.equal(second.isDefault, false);
      assert.equal(
        first.fullAddress,
        `استان ${provinceId}، شهر ${cityId}، خیابان ولیعصر، کوچه بهار، پلاک ۱۲، کدپستی 1234567890`,
      );

      await addresses.setDefault(customerId, second.id);
      const selectedAddresses = await addresses.list(customerId);
      assert.equal(selectedAddresses.filter(({ isDefault }) => isDefault).length, 1);
      assert.equal(selectedAddresses.find(({ id }) => id === second.id)?.isDefault, true);
      await assertAddressError(
        addresses.remove(customerId, second.id),
        'DEFAULT_ADDRESS_CANNOT_BE_DELETED',
      );
      await addresses.remove(customerId, first.id);
    });

    void test('تطابق شهر و استان را در ثبت و ویرایش اعتبارسنجی می‌کند', async () => {
      const customerId = await createCustomer();

      await assertAddressError(
        addresses.create(customerId, input('نامعتبر', otherProvinceId)),
        'LOCATION_MISMATCH',
      );
      const created = await addresses.create(customerId, input('معتبر'));
      await assertAddressError(
        addresses.update(customerId, created.id, { provinceId: otherProvinceId }),
        'LOCATION_MISMATCH',
      );
      assert.equal((await addresses.list(customerId))[0]?.provinceId, provinceId);
    });

    void test('سقف سه آدرس را enforce می‌کند و حذف ظرفیت را آزاد می‌کند', async () => {
      const customerId = await createCustomer();
      const created = await Promise.all(
        ['خانه', 'محل کار', 'خانه والدین'].map((title) =>
          addresses.create(customerId, input(title)),
        ),
      );

      await assertAddressError(
        addresses.create(customerId, input('اضافی')),
        'ADDRESS_LIMIT_REACHED',
      );
      await addresses.remove(customerId, created[1]!.id);
      await addresses.create(customerId, input('جایگزین'));
      assert.equal((await addresses.list(customerId)).length, 3);
    });

    void test('دو ثبت هم‌زمان نمی‌توانند از سقف سه آدرس عبور کنند', async () => {
      const customerId = await createCustomer();
      await addresses.create(customerId, input('اول'));
      await addresses.create(customerId, input('دوم'));

      const results = await Promise.allSettled([
        addresses.create(customerId, input('سوم')),
        addresses.create(customerId, input('چهارم')),
      ]);

      assert.equal(results.filter(({ status }) => status === 'fulfilled').length, 1);
      assert.equal(results.filter(({ status }) => status === 'rejected').length, 1);
      assert.equal((await addresses.list(customerId)).length, 3);
      const rejection = results.find(({ status }) => status === 'rejected');
      assert.ok(rejection?.status === 'rejected');
      assert.ok(rejection.reason instanceof CustomerAddressError);
      assert.equal(rejection.reason.code, 'ADDRESS_LIMIT_REACHED');
    });
  },
);
