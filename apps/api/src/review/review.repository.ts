import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import type { ReviewMutationDto } from './review.dto.js';

@Injectable()
export class ReviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  // وجود محصول را بدون بارگذاری داده‌های غیرضروری بررسی می‌کند.
  productExists(productId: string): Promise<boolean> {
    return this.prisma.product
      .count({ where: { id: productId } })
      .then((count) => count === 1);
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
