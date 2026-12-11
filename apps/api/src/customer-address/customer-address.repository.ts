import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import type { CreateCustomerAddressInput, UpdateCustomerAddressInput } from './customer-address.dto.js';

const ADDRESS_SELECT = {
  id: true,
  title: true,
  cityId: true,
  isDefault: true,
  addressLine: true,
  plaque: true,
  unit: true,
  postalCode: true,
  createdAt: true,
  updatedAt: true,
  city: { select: { name: true, province: { select: { id: true, name: true } } } },
} as const;

@Injectable()
export class CustomerAddressRepository {
  constructor(private readonly prisma: PrismaService) {}

  // فقط آدرس‌های مالک را با projection محدود جغرافیایی دریافت می‌کند.
  list(customerId: string) {
    return this.prisma.customerAddress.findMany({
      where: { customerId },
      select: ADDRESS_SELECT,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
  }

  // تعلق شهر به استان را هنگام نوشتن بررسی می‌کند.
  locationMatches(cityId: string, provinceId: string) {
    return this.prisma.city.count({ where: { id: cityId, provinceId } }).then((count) => count === 1);
  }

  // قفل تراکنشی مالک، شمارش و درج را در برابر ثبت هم‌زمان سریالی می‌کند.
  createWithinLimit(customerId: string, input: CreateCustomerAddressInput) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${customerId}, 0))::text AS lock_result
      `;
      const count = await transaction.customerAddress.count({ where: { customerId } });
      if (count >= 3) return null;
      return transaction.customerAddress.create({
        data: {
          customerId,
          cityId: input.cityId,
          isDefault: count === 0,
          title: input.title,
          addressLine: input.addressLine,
          plaque: input.plaque,
          postalCode: input.postalCode,
          ...(input.unit === undefined ? {} : { unit: input.unit }),
        },
        select: ADDRESS_SELECT,
      });
    });
  }

  update(customerId: string, addressId: string, input: UpdateCustomerAddressInput, cityId: string) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${customerId}, 0))::text AS lock_result
      `;
      const updated = await transaction.customerAddress.update({
        where: { id: addressId, customerId },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.addressLine !== undefined ? { addressLine: input.addressLine } : {}),
          ...(input.plaque !== undefined ? { plaque: input.plaque } : {}),
          ...(input.postalCode !== undefined ? { postalCode: input.postalCode } : {}),
          ...(input.unit !== undefined ? { unit: input.unit } : {}),
          ...(input.cityId !== undefined ? { cityId } : {}),
        },
        select: ADDRESS_SELECT,
      });
      // ویرایش محتوای آدرس، Draft فعال مبتنی بر نسخهٔ قبلی آن را نامعتبر می‌کند.
      await transaction.checkoutDraft.updateMany({
        where: { customerId, shippingAddressId: addressId, status: 'ACTIVE' },
        data: { status: 'INVALIDATED' },
      });
      return updated;
    });
  }

  findOwned(customerId: string, addressId: string) {
    return this.prisma.customerAddress.findFirst({
      where: { id: addressId, customerId },
      select: { id: true, cityId: true, city: { select: { provinceId: true } } },
    });
  }

  // قفل مالک، جابه‌جایی پیش‌فرض را اتمیک و در برابر درخواست‌های هم‌زمان ایمن نگه می‌دارد.
  setDefault(customerId: string, addressId: string) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${customerId}, 0))::text AS lock_result
      `;
      const selected = await transaction.customerAddress.findFirst({
        where: { id: addressId, customerId },
        select: { id: true, isDefault: true },
      });
      if (selected === null) return null;
      if (!selected.isDefault) {
        await transaction.customerAddress.updateMany({
          where: { customerId, isDefault: true },
          data: { isDefault: false },
        });
        await transaction.customerAddress.update({
          where: { id: addressId, customerId },
          data: { isDefault: true },
        });
      }
      return transaction.customerAddress.findFirstOrThrow({
        where: { id: addressId, customerId },
        select: ADDRESS_SELECT,
      });
    });
  }

  // حذف را با قفل مالک انجام می‌دهد تا آدرس پیش‌فرض در رقابت با انتخاب یا ثبت قابل حذف نباشد.
  deleteNonDefault(customerId: string, addressId: string) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${customerId}, 0))::text AS lock_result
      `;
      const address = await transaction.customerAddress.findFirst({
        where: { id: addressId, customerId },
        select: { isDefault: true },
      });
      if (address === null) return 'not-found' as const;
      if (address.isDefault) return 'default' as const;
      // حذف آدرس، Draft فعال وابسته را پیش از جداشدن رابطه نامعتبر می‌کند.
      await transaction.checkoutDraft.updateMany({
        where: { customerId, shippingAddressId: addressId, status: 'ACTIVE' },
        data: { status: 'INVALIDATED' },
      });
      await transaction.customerAddress.delete({ where: { id: addressId, customerId } });
      return 'deleted' as const;
    });
  }
}
