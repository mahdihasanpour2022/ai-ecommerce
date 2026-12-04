import { ApiProperty } from '@nestjs/swagger';

import { PublicProductImageDto } from '../catalog/public-catalog.dto.js';
import { CartError } from './cart.errors.js';

export const MAX_CART_ITEM_QUANTITY = 99;

const CANONICAL_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const MAX_DATABASE_INTEGER = 2_147_483_647;
const CART_AVAILABILITY_STATUSES = ['AVAILABLE', 'OUT_OF_STOCK', 'INACTIVE'] as const;

export type CartAvailabilityStatus = (typeof CART_AVAILABILITY_STATUSES)[number];

export interface AddCartItemInput {
  readonly variantId: string;
  readonly quantity: number;
}

export interface UpdateCartItemInput {
  readonly quantity: number;
}

export class AddCartItemRequestDto {
  @ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })
  variantId!: string;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_CART_ITEM_QUANTITY, example: 1 })
  quantity!: number;
}

export class UpdateCartItemRequestDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_CART_ITEM_QUANTITY, example: 2 })
  quantity!: number;
}

export class CartItemResultDto {
  @ApiProperty({ format: 'uuid' })
  cartItemId!: string;

  @ApiProperty({ format: 'uuid' })
  productId!: string;

  @ApiProperty({ format: 'uuid' })
  variantId!: string;

  @ApiProperty({ minLength: 1, maxLength: 200 })
  name!: string;

  @ApiProperty({ type: String, minLength: 1, maxLength: 200, nullable: true })
  description!: string | null;

  @ApiProperty({ type: () => PublicProductImageDto, nullable: true })
  mainImage!: PublicProductImageDto | null;

  @ApiProperty({ minLength: 1, maxLength: 64 })
  sku!: string;

  @ApiProperty({ type: String, minLength: 1, maxLength: 80, nullable: true })
  color!: string | null;

  @ApiProperty({ type: String, minLength: 1, maxLength: 80, nullable: true })
  size!: string | null;

  @ApiProperty({ type: 'object', additionalProperties: true, example: { جنس: 'کتان' } })
  specifications!: Readonly<Record<string, unknown>>;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_CART_ITEM_QUANTITY })
  quantity!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: MAX_CART_ITEM_QUANTITY,
    description: 'Maximum quantity currently selectable for this Cart item.',
  })
  maxQuantity!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    description: 'Monetary value expressed in the root Cart currency.',
  })
  originalUnitPrice!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    description: 'Monetary value expressed in the root Cart currency.',
  })
  payableUnitPrice!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: 100,
    description: 'Current Product discount percentage applied to one unit.',
  })
  unitDiscount!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    description: 'Monetary value expressed in the root Cart currency.',
  })
  originalLineTotal!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    description: 'Monetary value expressed in the root Cart currency.',
  })
  payableLineTotal!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: 100,
    description: 'Current Product discount percentage applied to this Cart line.',
  })
  lineDiscount!: number;

  @ApiProperty({
    enum: ['IRR'],
    example: 'IRR',
    description: 'Currency shared by every monetary property on this Cart item.',
  })
  currency!: 'IRR';

  @ApiProperty({ enum: CART_AVAILABILITY_STATUSES })
  availabilityStatus!: CartAvailabilityStatus;
}

export class CartResultDto {
  @ApiProperty({ type: () => CartItemResultDto, isArray: true })
  items!: CartItemResultDto[];

  @ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })
  distinctItemsCount!: number;

  @ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })
  totalQuantity!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    description: 'Monetary value expressed in the root Cart currency.',
  })
  originalItemsTotal!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    description: 'Monetary value expressed in the root Cart currency.',
  })
  payableItemsTotal!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    description: 'Monetary value expressed in the root Cart currency.',
  })
  totalDiscount!: number;

  @ApiProperty({
    enum: ['IRR'],
    example: 'IRR',
    description: 'Shared currency for every monetary property in this flat Cart result.',
  })
  currency!: 'IRR';

  @ApiProperty()
  isCheckoutEligible!: boolean;

  @ApiProperty({ format: 'date-time', example: '2026-12-03T10:30:00.000Z' })
  updatedAt!: string;
}

export class CartIndicatorResultDto {
  @ApiProperty({ type: 'integer', minimum: 0, maximum: MAX_DATABASE_INTEGER })
  totalQuantity!: number;
}

// شناسهٔ آیتم مسیر را پیش از دسترسی به داده‌ها به UUID استاندارد محدود می‌کند.
export function parseCartItemId(value: unknown): string {
  if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) {
    throw new CartError('VALIDATION_FAILED', ['itemId']);
  }
  return value;
}

// بدنهٔ افزودن را بدون پذیرش کلید ناشناخته و با شناسهٔ واریانت معتبر می‌پذیرد.
export function parseAddCartItemRequest(body: unknown): AddCartItemInput {
  if (!isRecord(body) || !hasExactKeys(body, ['variantId', 'quantity'])) {
    throw new CartError('VALIDATION_FAILED');
  }
  if (typeof body.variantId !== 'string' || !CANONICAL_UUID_PATTERN.test(body.variantId)) {
    throw new CartError('VALIDATION_FAILED', ['variantId']);
  }
  return {
    variantId: body.variantId,
    quantity: parseCartQuantity(body.quantity),
  };
}

// بدنهٔ ویرایش را به کمیت مطلق مثبت و همان سقف افزودن محدود می‌کند.
export function parseUpdateCartItemRequest(body: unknown): UpdateCartItemInput {
  if (!isRecord(body) || !hasExactKeys(body, ['quantity'])) {
    throw new CartError('VALIDATION_FAILED');
  }
  return { quantity: parseCartQuantity(body.quantity) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && !Array.isArray(value) && typeof value === 'object';
}

function hasExactKeys(record: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(record);
  return keys.length === expected.length && expected.every((key) => key in record);
}

// کمیت را فقط به‌صورت عدد صحیح مثبت در محدودهٔ عمومی هر ردیف می‌پذیرد.
function parseCartQuantity(value: unknown): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_CART_ITEM_QUANTITY
  ) {
    throw new CartError('CART_QUANTITY_INVALID', ['quantity']);
  }
  return value;
}
