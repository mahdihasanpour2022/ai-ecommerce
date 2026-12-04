import { Injectable } from '@nestjs/common';

import { persistedSpecifications } from '../catalog/product-specification.js';
import type { PublicProductImageDto } from '../catalog/public-catalog.dto.js';
import {
  MAX_CART_ITEM_QUANTITY,
  type AddCartItemInput,
  type CartIndicatorResultDto,
  type CartItemResultDto,
  type CartResultDto,
  type UpdateCartItemInput,
} from './cart.dto.js';
import { CartError } from './cart.errors.js';
import { CartRepository, type CartProjectionRecord } from './cart.repository.js';

const EMPTY_CART_UPDATED_AT = new Date(0).toISOString();

@Injectable()
export class CartService {
  constructor(private readonly repository: CartRepository) {}

  // نشانگر هدر را فقط از مجموع کمیت‌های ذخیره‌شده و بدون داده‌های کاتالوگ می‌سازد.
  async indicator(customerId: string): Promise<CartIndicatorResultDto> {
    const totalQuantity = await this.repository.totalQuantity(customerId);
    if (!Number.isSafeInteger(totalQuantity) || totalQuantity < 0) {
      throw new Error('Cart total quantity is invalid.');
    }
    return { totalQuantity };
  }

  // تمام خواندن‌ها و پاسخ‌های mutation را از یک projection مبتنی بر دادهٔ جاری کاتالوگ عبور می‌دهد.
  async project(customerId: string): Promise<CartResultDto> {
    const cart = await this.repository.cartProjection(customerId);
    if (cart === null) return emptyCartResult();

    const items = cart.items.map(projectItem);
    const originalItemsTotal = items.reduce(
      (total, item) => total + BigInt(item.originalLineTotal),
      0n,
    );
    const payableItemsTotal = items.reduce(
      (total, item) => total + BigInt(item.payableLineTotal),
      0n,
    );
    const totalQuantity = items.reduce((total, item) => total + BigInt(item.quantity), 0n);

    return {
      items,
      distinctItemsCount: items.length,
      totalQuantity: safeNumber(totalQuantity, 'Cart total quantity'),
      originalItemsTotal: safeNumber(originalItemsTotal, 'Cart original total'),
      payableItemsTotal: safeNumber(payableItemsTotal, 'Cart payable total'),
      totalDiscount: safeNumber(
        originalItemsTotal - payableItemsTotal,
        'Cart total discount',
      ),
      currency: 'IRR',
      isCheckoutEligible:
        items.length > 0 && items.every(({ availabilityStatus }) => availabilityStatus === 'AVAILABLE'),
      updatedAt: cart.updatedAt.toISOString(),
    };
  }

  // نتیجهٔ افزودن اتمیک را به خطای دامنه یا projection کامل و به‌روز سبد تبدیل می‌کند.
  async addItem(customerId: string, input: AddCartItemInput): Promise<CartResultDto> {
    const outcome = await this.repository.addItem(customerId, input);
    if (outcome === 'VARIANT_UNAVAILABLE') {
      throw new CartError('CART_VARIANT_UNAVAILABLE');
    }
    if (outcome === 'INSUFFICIENT_INVENTORY') {
      throw new CartError('CART_INSUFFICIENT_INVENTORY');
    }
    if (outcome === 'QUANTITY_INVALID') {
      throw new CartError('CART_QUANTITY_INVALID', ['quantity']);
    }
    return this.project(customerId);
  }

  // نتیجهٔ ویرایش را بدون افشای مالکیت ردیف به خطای دامنه یا نمای کامل و به‌روز سبد تبدیل می‌کند.
  async updateItem(
    customerId: string,
    itemId: string,
    input: UpdateCartItemInput,
  ): Promise<CartResultDto> {
    const outcome = await this.repository.updateItem(customerId, itemId, input);
    if (outcome === 'ITEM_NOT_FOUND') {
      throw new CartError('CART_ITEM_NOT_FOUND');
    }
    if (outcome === 'VARIANT_UNAVAILABLE') {
      throw new CartError('CART_VARIANT_UNAVAILABLE');
    }
    if (outcome === 'INSUFFICIENT_INVENTORY') {
      throw new CartError('CART_INSUFFICIENT_INVENTORY');
    }
    return this.project(customerId);
  }

  // حذف را بدون افشای مالکیت ردیف به خطای دامنه یا نمای کامل و به‌روز سبد تبدیل می‌کند.
  async removeItem(customerId: string, itemId: string): Promise<CartResultDto> {
    const outcome = await this.repository.removeItem(customerId, itemId);
    if (outcome === 'ITEM_NOT_FOUND') {
      throw new CartError('CART_ITEM_NOT_FOUND');
    }
    return this.project(customerId);
  }

  // پاک‌سازی اتمیک را به نمای کامل و خالی سبد برای همان مشتری تبدیل می‌کند.
  async clear(customerId: string): Promise<CartResultDto> {
    await this.repository.clear(customerId);
    return this.project(customerId);
  }
}

// هر ردیف را فقط از قیمت، تخفیف، موجودی و وضعیت فعلی کاتالوگ محاسبه می‌کند.
function projectItem(item: CartProjectionRecord['items'][number]): CartItemResultDto {
  const { product } = item.variant;
  const quantity = persistedQuantity(item.quantity);
  const isActive = product.status === 'ACTIVE' && item.variant.isActive;
  const onHandQuantity = persistedStock(item.variant.inventory?.onHandQuantity ?? 0);
  const maxQuantity = isActive ? Math.min(onHandQuantity, MAX_CART_ITEM_QUANTITY) : 0;
  const originalUnitPrice = persistedMoney(product.originalPriceRial, 'Product original price');
  const payableUnitPrice = discountedPrice(
    product.originalPriceRial,
    product.discountPercent,
  );
  const originalLineTotal = originalUnitPrice * BigInt(quantity);
  const payableLineTotal = payableUnitPrice * BigInt(quantity);
  const image = item.variant.image ?? product.images[0] ?? null;

  return {
    cartItemId: item.id,
    productId: product.id,
    variantId: item.variantId,
    name: product.name,
    description: product.description,
    mainImage: image === null ? null : publicImage(image),
    sku: item.variant.sku,
    color: item.variant.color,
    size: item.variant.size,
    specifications: persistedSpecifications(product.specifications),
    quantity,
    maxQuantity,
    originalUnitPrice: safeNumber(originalUnitPrice, 'Cart original unit price'),
    payableUnitPrice: safeNumber(payableUnitPrice, 'Cart payable unit price'),
    unitDiscount: product.discountPercent,
    originalLineTotal: safeNumber(originalLineTotal, 'Cart original line total'),
    payableLineTotal: safeNumber(payableLineTotal, 'Cart payable line total'),
    lineDiscount: product.discountPercent,
    currency: 'IRR',
    availabilityStatus: !isActive
      ? 'INACTIVE'
      : onHandQuantity < quantity
        ? 'OUT_OF_STOCK'
        : 'AVAILABLE',
  };
}

// نبود رکورد سبد را به پاسخ خالی و پایدار تبدیل می‌کند و زمان ساختگی جاری تولید نمی‌کند.
function emptyCartResult(): CartResultDto {
  return {
    items: [],
    distinctItemsCount: 0,
    totalQuantity: 0,
    originalItemsTotal: 0,
    payableItemsTotal: 0,
    totalDiscount: 0,
    currency: 'IRR',
    isCheckoutEligible: false,
    updatedAt: EMPTY_CART_UPDATED_AT,
  };
}

// قرارداد تصویر عمومی محصول را بدون تعریف شکل موازی بازاستفاده می‌کند.
function publicImage(
  image: NonNullable<CartProjectionRecord['items'][number]['variant']['image']>,
): PublicProductImageDto {
  return {
    id: image.id,
    url: `/api/v1/catalog/product-images/${image.id}/content`,
    width: image.width,
    height: image.height,
    mediaType: image.mediaType,
  };
}

// تخفیف درصدی را با محاسبهٔ صحیح bigint و بدون اعتماد به مقدار محاسبه‌شدهٔ کلاینت اعمال می‌کند.
function discountedPrice(originalPrice: bigint, discountPercent: number): bigint {
  if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 100) {
    throw new Error('Persisted Product discount is invalid.');
  }
  return persistedMoney(
    (originalPrice * BigInt(100 - discountPercent)) / 100n,
    'Product payable price',
  );
}

// مبلغ پایدار را پیش از ورود به محاسبات سبد غیرمنفی نگه می‌دارد.
function persistedMoney(value: bigint, field: string): bigint {
  if (value < 0n) throw new Error(`${field} is invalid.`);
  return value;
}

// کمیت ذخیره‌شده را با همان مرز عمومی درخواست‌های سبد تطبیق می‌دهد.
function persistedQuantity(value: number): number {
  if (!Number.isInteger(value) || value < 1 || value > MAX_CART_ITEM_QUANTITY) {
    throw new Error('Persisted Cart quantity is invalid.');
  }
  return value;
}

function persistedStock(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error('Persisted Variant inventory is invalid.');
  }
  return value;
}

// خروجی bigint را فقط در محدودهٔ صحیح و امن JSON به number تبدیل می‌کند.
function safeNumber(value: bigint, field: string): number {
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < 0) throw new Error(`${field} is invalid.`);
  return result;
}
