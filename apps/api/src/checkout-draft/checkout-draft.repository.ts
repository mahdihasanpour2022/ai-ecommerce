import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import type { CreateCheckoutDraftInput } from './checkout-draft.dto.js';

export const CHECKOUT_DRAFT_LIFETIME_MS = 15 * 60_000;
export const DELIVERY_SLOT_DRAFT_CAPACITY = 500;

export interface CheckoutDraftRecord {
  readonly id: string;
  readonly shippingAddressId: string | null;
  readonly deliveryDate: Date;
  readonly deliverySlotId: string;
  readonly reviewedCartUpdatedAt: Date;
  readonly distinctItemsCount: number;
  readonly totalQuantity: number;
  readonly originalItemsTotal: bigint;
  readonly payableItemsTotal: bigint;
  readonly totalDiscount: bigint;
  readonly currency: string;
  readonly status: 'ACTIVE' | 'SUPERSEDED' | 'INVALIDATED' | 'CONSUMED';
  readonly expiresAt: Date;
}

export type CreateCheckoutDraftOutcome =
  | { readonly kind: 'created'; readonly draft: CheckoutDraftRecord }
  | {
      readonly kind:
        | 'address_not_found'
        | 'cart_changed'
        | 'cart_empty'
        | 'cart_unavailable'
        | 'slot_full';
    };

const DRAFT_SELECT = {
  id: true,
  shippingAddressId: true,
  deliveryDate: true,
  deliverySlotId: true,
  reviewedCartUpdatedAt: true,
  distinctItemsCount: true,
  totalQuantity: true,
  originalItemsTotal: true,
  payableItemsTotal: true,
  totalDiscount: true,
  currency: true,
  status: true,
  expiresAt: true,
} as const;

@Injectable()
export class CheckoutDraftRepository {
  constructor(private readonly prisma: PrismaService) {}

  // اعتبارسنجی سبد، مالکیت آدرس، رزرو ظرفیت و ایجاد Draft را زیر قفل‌های پایدار یک تراکنش انجام می‌دهد.
  createValidated(
    customerId: string,
    input: CreateCheckoutDraftInput,
    now: Date,
  ): Promise<CreateCheckoutDraftOutcome> {
    const deliveryDate = new Date(`${input.deliveryDate}T00:00:00.000Z`);
    const expiresAt = new Date(now.getTime() + CHECKOUT_DRAFT_LIFETIME_MS);

    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${customerId}, 0))::text AS lock_result
      `;

      const cart = await transaction.cart.findUnique({
        where: { customerId },
        select: {
          id: true,
          updatedAt: true,
          items: {
            select: {
              quantity: true,
              variant: {
                select: {
                  isActive: true,
                  inventory: { select: { onHandQuantity: true } },
                  product: {
                    select: {
                      status: true,
                      originalPriceRial: true,
                      discountPercent: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
      if (cart === null || cart.items.length === 0) return { kind: 'cart_empty' } as const;
      if (cart.updatedAt.getTime() !== input.reviewedCartUpdatedAt.getTime()) {
        return { kind: 'cart_changed' } as const;
      }

      const address = await transaction.customerAddress.findFirst({
        where: { id: input.shippingAddressId, customerId },
        select: { id: true },
      });
      if (address === null) return { kind: 'address_not_found' } as const;

      // قیمت و موجودی را فقط از رکوردهای فعلی کاتالوگ محاسبه می‌کند و هیچ مبلغی از Client نمی‌پذیرد.
      let totalQuantity = 0;
      let originalItemsTotal = 0n;
      let payableItemsTotal = 0n;
      for (const item of cart.items) {
        const { product } = item.variant;
        const stock = item.variant.inventory?.onHandQuantity ?? 0;
        if (
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          !item.variant.isActive ||
          product.status !== 'ACTIVE' ||
          !Number.isSafeInteger(stock) ||
          stock < item.quantity ||
          product.originalPriceRial < 0n ||
          !Number.isInteger(product.discountPercent) ||
          product.discountPercent < 0 ||
          product.discountPercent > 100
        ) {
          return { kind: 'cart_unavailable' } as const;
        }
        const quantity = BigInt(item.quantity);
        totalQuantity += item.quantity;
        originalItemsTotal += product.originalPriceRial * quantity;
        payableItemsTotal +=
          ((product.originalPriceRial * BigInt(100 - product.discountPercent)) / 100n) * quantity;
      }

      const capacityKey = `${input.deliveryDate}:${input.deliverySlotId}`;
      // قفل مشترک تاریخ و بازه مانع عبور درخواست‌های هم‌زمان از سقف رزرو می‌شود.
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${capacityKey}, 1))::text AS lock_result
      `;
      const reserved = await transaction.checkoutDraft.count({
        where: {
          deliveryDate,
          deliverySlotId: input.deliverySlotId,
          OR: [
            { status: 'ACTIVE', expiresAt: { gt: now }, customerId: { not: customerId } },
            { status: 'CONSUMED' },
          ],
        },
      });
      if (reserved >= DELIVERY_SLOT_DRAFT_CAPACITY) return { kind: 'slot_full' } as const;

      await transaction.checkoutDraft.updateMany({
        where: { customerId, status: 'ACTIVE' },
        data: { status: 'SUPERSEDED' },
      });

      const draft = await transaction.checkoutDraft.create({
        data: {
          customerId,
          cartId: cart.id,
          shippingAddressId: address.id,
          deliveryDate,
          deliverySlotId: input.deliverySlotId,
          reviewedCartUpdatedAt: cart.updatedAt,
          distinctItemsCount: cart.items.length,
          totalQuantity,
          originalItemsTotal,
          payableItemsTotal,
          totalDiscount: originalItemsTotal - payableItemsTotal,
          expiresAt,
          createdAt: now,
        },
        select: DRAFT_SELECT,
      });
      return { kind: 'created', draft } as const;
    }, { maxWait: 5000, timeout: 10000 });
  }

  // Draft را فقط در مرز مالک همان نشست واکشی می‌کند تا وجود دادهٔ مشتری دیگر افشا نشود.
  findOwned(customerId: string, draftId: string): Promise<CheckoutDraftRecord | null> {
    return this.prisma.checkoutDraft.findFirst({
      where: { id: draftId, customerId },
      select: DRAFT_SELECT,
    });
  }
}
