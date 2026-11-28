import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import type { RatingMutationDto } from './rating.dto.js';

export interface CustomerProductRatingState {
  readonly productExists: boolean;
  readonly myRate: number | null;
  readonly myReview: string | null;
}

@Injectable()
export class RatingRepository {
  constructor(private readonly prisma: PrismaService) {}

  // وجود محصول را مستقل از داده‌های قابل‌اعتماد کاربر و بدون بارگذاری رکورد کامل بررسی می‌کند.
  productExists(productId: string): Promise<boolean> {
    return this.prisma.product
      .count({ where: { id: productId } })
      .then((count) => count === 1);
  }

  // وضعیت شخصی امتیاز و دیدگاه را در یک خواندن محدود و بدون افشای دادهٔ سایر مشتریان برمی‌گرداند.
  async customerProductState(
    customerId: string,
    productId: string,
  ): Promise<CustomerProductRatingState> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        ratings: {
          where: { customerId },
          select: { score: true },
          take: 1,
        },
        reviews: {
          where: { customerId },
          select: { text: true },
          take: 1,
        },
      },
    });

    return {
      productExists: product !== null,
      myRate: product?.ratings[0]?.score ?? null,
      myReview: product?.reviews[0]?.text ?? null,
    };
  }

  // قید یکتای مشتری و محصول را مرجع create/update هم‌زمان قرار می‌دهد تا ردیف تکراری ساخته نشود.
  async save(customerId: string, productId: string, score: number): Promise<RatingMutationDto> {
    return this.prisma.productRating.upsert({
      where: { customerId_productId: { customerId, productId } },
      create: { customerId, productId, score },
      update: { score },
      select: { productId: true, score: true },
    });
  }
}
