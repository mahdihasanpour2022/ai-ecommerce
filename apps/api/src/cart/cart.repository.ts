import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

const CART_IMAGE_SELECT = {
  id: true,
  mediaType: true,
  width: true,
  height: true,
} as const;
const CART_ITEM_ORDER_BY: Prisma.CartItemOrderByWithRelationInput[] = [
  { createdAt: 'asc' },
  { id: 'asc' },
];

const CART_SELECT = {
  updatedAt: true,
  items: {
    orderBy: CART_ITEM_ORDER_BY,
    select: {
      id: true,
      variantId: true,
      quantity: true,
      variant: {
        select: {
          sku: true,
          size: true,
          color: true,
          isActive: true,
          inventory: { select: { onHandQuantity: true } },
          image: { select: CART_IMAGE_SELECT },
          product: {
            select: {
              id: true,
              name: true,
              description: true,
              status: true,
              originalPriceRial: true,
              discountPercent: true,
              specifications: true,
              images: {
                select: CART_IMAGE_SELECT,
                orderBy: { position: 'asc' as const },
                take: 1,
              },
            },
          },
        },
      },
    },
  },
} as const;

export type CartProjectionRecord = Prisma.CartGetPayload<{ select: typeof CART_SELECT }>;

@Injectable()
export class CartRepository {
  constructor(private readonly prisma: PrismaService) {}

  // مجموع کمیت سبد مشتری را بدون بارگذاری projection کامل محصولات محاسبه می‌کند.
  async totalQuantity(customerId: string): Promise<number> {
    const result = await this.prisma.cartItem.aggregate({
      where: { cart: { is: { customerId } } },
      _sum: { quantity: true },
    });
    return result._sum.quantity ?? 0;
  }

  // سبد مشتری را با حداقل دادهٔ کاتالوگ لازم برای projection عمومی و با ترتیب پایدار می‌خواند.
  cartProjection(customerId: string): Promise<CartProjectionRecord | null> {
    return this.prisma.cart.findUnique({
      where: { customerId },
      select: CART_SELECT,
    });
  }
}
