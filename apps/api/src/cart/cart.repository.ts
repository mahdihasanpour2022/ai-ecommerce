import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  MAX_CART_ITEM_QUANTITY,
  type AddCartItemInput,
} from './cart.dto.js';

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
export type AddCartItemOutcome =
  | 'ADDED'
  | 'VARIANT_UNAVAILABLE'
  | 'INSUFFICIENT_INVENTORY'
  | 'QUANTITY_INVALID';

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

  // قفل ردیف مشتری، ساخت سبد و افزایش واریانت را برای درخواست‌های هم‌زمان یکپارچه و یکتا نگه می‌دارد.
  addItem(customerId: string, input: AddCartItemInput): Promise<AddCartItemOutcome> {
    return this.prisma.$transaction(async (transaction) => {
      const customers = await transaction.$queryRaw<Array<{ readonly id: string }>>`
        SELECT id::text AS id
        FROM customers
        WHERE id = ${customerId}::uuid
        FOR UPDATE
      `;
      if (customers[0] === undefined) throw new Error('Authenticated Customer does not exist.');

      const variant = await transaction.productVariant.findUnique({
        where: { id: input.variantId },
        select: {
          isActive: true,
          product: { select: { status: true } },
          inventory: { select: { onHandQuantity: true } },
        },
      });
      if (variant === null || !variant.isActive || variant.product.status !== 'ACTIVE') {
        return 'VARIANT_UNAVAILABLE';
      }

      const cart = await transaction.cart.findUnique({
        where: { customerId },
        select: { id: true },
      });
      const currentItem =
        cart === null
          ? null
          : await transaction.cartItem.findUnique({
              where: {
                cartId_variantId: { cartId: cart.id, variantId: input.variantId },
              },
              select: { quantity: true },
            });
      const resultingQuantity = (currentItem?.quantity ?? 0) + input.quantity;
      if (resultingQuantity > MAX_CART_ITEM_QUANTITY) return 'QUANTITY_INVALID';
      if (
        variant.inventory === null ||
        variant.inventory.onHandQuantity < resultingQuantity
      ) {
        return 'INSUFFICIENT_INVENTORY';
      }

      const resolvedCart =
        cart ??
        (await transaction.cart.create({
          data: { customerId },
          select: { id: true },
        }));
      await transaction.cartItem.upsert({
        where: {
          cartId_variantId: {
            cartId: resolvedCart.id,
            variantId: input.variantId,
          },
        },
        create: {
          cartId: resolvedCart.id,
          variantId: input.variantId,
          quantity: resultingQuantity,
        },
        update: { quantity: resultingQuantity },
      });
      await transaction.cart.update({
        where: { id: resolvedCart.id },
        data: { updatedAt: new Date() },
      });
      return 'ADDED';
    }, { maxWait: 5000, timeout: 10000 });
  }
}
