import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  MAX_CART_ITEM_QUANTITY,
  type AddCartItemInput,
  type UpdateCartItemInput,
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
export type UpdateCartItemOutcome =
  | 'UPDATED'
  | 'ITEM_NOT_FOUND'
  | 'VARIANT_UNAVAILABLE'
  | 'INSUFFICIENT_INVENTORY';
export type RemoveCartItemOutcome = 'REMOVED' | 'ITEM_NOT_FOUND';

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
      await lockCustomerCheckoutState(transaction, customerId);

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
      await invalidateActiveDrafts(transaction, resolvedCart.id);
      await transaction.cart.update({
        where: { id: resolvedCart.id },
        data: { updatedAt: new Date() },
      });
      return 'ADDED';
    }, { maxWait: 5000, timeout: 10000 });
  }

  // ردیف را فقط در سبد همان مشتری پیدا می‌کند و پیش از ثبت مقدار مطلق، وضعیت فروش و موجودی را دوباره می‌سنجد.
  updateItem(
    customerId: string,
    itemId: string,
    input: UpdateCartItemInput,
  ): Promise<UpdateCartItemOutcome> {
    return this.prisma.$transaction(async (transaction) => {
      await lockCustomerCheckoutState(transaction, customerId);
      const item = await transaction.cartItem.findFirst({
        where: {
          id: itemId,
          cart: { is: { customerId } },
        },
        select: {
          cartId: true,
          variant: {
            select: {
              isActive: true,
              product: { select: { status: true } },
              inventory: { select: { onHandQuantity: true } },
            },
          },
        },
      });
      if (item === null) return 'ITEM_NOT_FOUND';
      if (!item.variant.isActive || item.variant.product.status !== 'ACTIVE') {
        return 'VARIANT_UNAVAILABLE';
      }
      if (
        item.variant.inventory === null ||
        item.variant.inventory.onHandQuantity < input.quantity
      ) {
        return 'INSUFFICIENT_INVENTORY';
      }

      const updated = await transaction.cartItem.updateMany({
        where: { id: itemId, cartId: item.cartId },
        data: { quantity: input.quantity },
      });
      if (updated.count !== 1) return 'ITEM_NOT_FOUND';

      await invalidateActiveDrafts(transaction, item.cartId);
      await transaction.cart.update({
        where: { id: item.cartId },
        data: { updatedAt: new Date() },
      });
      return 'UPDATED';
    });
  }

  // ردیف را در یک تراکنش فقط از سبد همان مشتری حذف می‌کند و زمان تغییر سبد را به‌روز نگه می‌دارد.
  removeItem(customerId: string, itemId: string): Promise<RemoveCartItemOutcome> {
    return this.prisma.$transaction(async (transaction) => {
      await lockCustomerCheckoutState(transaction, customerId);
      const item = await transaction.cartItem.findFirst({
        where: {
          id: itemId,
          cart: { is: { customerId } },
        },
        select: { cartId: true },
      });
      if (item === null) return 'ITEM_NOT_FOUND';

      const deleted = await transaction.cartItem.deleteMany({
        where: { id: itemId, cartId: item.cartId },
      });
      if (deleted.count !== 1) return 'ITEM_NOT_FOUND';

      await invalidateActiveDrafts(transaction, item.cartId);
      await transaction.cart.update({
        where: { id: item.cartId },
        data: { updatedAt: new Date() },
      });
      return 'REMOVED';
    });
  }

  // همهٔ ردیف‌های سبد همان مشتری را یک‌جا حذف می‌کند و سبد خالی را بدون تغییر نگه می‌دارد.
  clear(customerId: string): Promise<void> {
    return this.prisma.$transaction(async (transaction) => {
      await lockCustomerCheckoutState(transaction, customerId);
      const cart = await transaction.cart.findUnique({
        where: { customerId },
        select: { id: true },
      });
      if (cart === null) return;

      const deleted = await transaction.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
      if (deleted.count === 0) return;

      await invalidateActiveDrafts(transaction, cart.id);
      await transaction.cart.update({
        where: { id: cart.id },
        data: { updatedAt: new Date() },
      });
    });
  }
}

// قفل مشترک مشتری، تغییر سبد و ساخت Draft همان مشتری را به‌ترتیب قطعی اجرا می‌کند.
async function lockCustomerCheckoutState(
  transaction: Prisma.TransactionClient,
  customerId: string,
): Promise<void> {
  await transaction.$queryRaw`
    SELECT pg_advisory_xact_lock(hashtextextended(${customerId}, 0))::text AS lock_result
  `;
  const customerExists = await transaction.customer.count({ where: { id: customerId } });
  if (customerExists !== 1) throw new Error('Authenticated Customer does not exist.');
}

// هر تغییر واقعی سبد، Draftهای وابسته را در همان تراکنش از چرخهٔ پرداخت خارج می‌کند.
function invalidateActiveDrafts(
  transaction: Prisma.TransactionClient,
  cartId: string,
): Promise<{ readonly count: number }> {
  return transaction.checkoutDraft.updateMany({
    where: { cartId, status: 'ACTIVE' },
    data: { status: 'INVALIDATED' },
  });
}
