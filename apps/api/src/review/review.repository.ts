import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import type { ReviewListQuery, ReviewMutationDto } from './review.dto.js';

export interface PublicReviewRecord {
  readonly id: string;
  readonly text: string;
  readonly createdAt: Date;
  readonly customer: {
    readonly firstName: string;
    readonly lastName: string;
    readonly ratings: readonly { readonly score: number }[];
  };
}

@Injectable()
export class ReviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  // وجود محصول را بدون بارگذاری داده‌های غیرضروری بررسی می‌کند.
  productExists(productId: string): Promise<boolean> {
    return this.prisma.product
      .count({ where: { id: productId } })
      .then((count) => count === 1);
  }

  publicProductExists(productId: string): Promise<boolean> {
    return this.prisma.product
      .count({ where: { id: productId, status: 'ACTIVE' } })
      .then((count) => count === 1);
  }

  async list(
    productId: string,
    query: ReviewListQuery,
  ): Promise<{ readonly rows: PublicReviewRecord[]; readonly totalItems: number }> {
    const where = { productId } as const;
    const [totalItems, rows] = await Promise.all([
      this.prisma.productReview.count({ where }),
      this.prisma.productReview.findMany({
        where,
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        select: {
          id: true,
          text: true,
          createdAt: true,
          customer: {
            select: {
              firstName: true,
              lastName: true,
              ratings: {
                where: { productId },
                take: 1,
                select: { score: true },
              },
            },
          },
        },
      }),
    ]);
    return { rows, totalItems };
  }

  // درج اتمیک و قید یکتای پایگاه‌داده از ثبت هم‌زمان دیدگاه تکراری جلوگیری می‌کنند.
  create(customerId: string, productId: string, text: string): Promise<ReviewMutationDto> {
    return this.prisma.productReview
      .create({
        data: { customerId, productId, text },
        select: { id: true },
      })
      .then(({ id }) => ({ id, isPublished: true }));
  }
}
