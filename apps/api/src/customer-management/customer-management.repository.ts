import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import type { CustomerListQuery } from './customer-management.dto.js';

const CUSTOMER_LIST_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  mobile: true,
  disabledAt: true,
  lastLoginAt: true,
  createdAt: true,
  _count: { select: { orders: true } },
} as const;

export type CustomerListRecord = Prisma.CustomerGetPayload<{
  select: typeof CUSTOMER_LIST_SELECT;
}>;

@Injectable()
export class CustomerManagementRepository {
  constructor(private readonly prisma: PrismaService) {}

  // شمارش و رکوردها را با where یکسان، select حداقلی و بدون query اضافی برای سفارش‌ها می‌خواند.
  async list(query: CustomerListQuery): Promise<{
    readonly rows: CustomerListRecord[];
    readonly totalItems: number;
  }> {
    const where: Prisma.CustomerWhereInput = {
      ...(query.firstName === undefined
        ? {}
        : { firstName: { contains: query.firstName, mode: 'insensitive' as const } }),
      ...(query.lastName === undefined
        ? {}
        : { lastName: { contains: query.lastName, mode: 'insensitive' as const } }),
      ...(query.mobile === undefined ? {} : { mobile: query.mobile }),
    };
    const [totalItems, rows] = await Promise.all([
      this.prisma.customer.count({ where }),
      this.prisma.customer.findMany({
        where,
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        select: CUSTOMER_LIST_SELECT,
      }),
    ]);
    return { rows, totalItems };
  }
}
