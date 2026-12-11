import { ApiProperty } from '@nestjs/swagger';

import { CheckoutDraftError } from './checkout-draft.errors.js';

export const DELIVERY_SLOT_IDS = [
  'slot_09_12',
  'slot_12_15',
  'slot_15_18',
  'slot_18_21',
] as const;

export type DeliverySlotId = (typeof DELIVERY_SLOT_IDS)[number];

export interface CreateCheckoutDraftInput {
  readonly shippingAddressId: string;
  readonly deliveryDate: string;
  readonly deliverySlotId: DeliverySlotId;
  readonly reviewedCartUpdatedAt: Date;
}

export class CreateCheckoutDraftRequestDto {
  @ApiProperty({ format: 'uuid' })
  shippingAddressId!: string;

  @ApiProperty({ format: 'date', example: '2026-12-20' })
  deliveryDate!: string;

  @ApiProperty({ enum: DELIVERY_SLOT_IDS, example: 'slot_09_12' })
  deliverySlotId!: DeliverySlotId;

  @ApiProperty({ format: 'date-time', example: '2026-12-11T10:30:00.000Z' })
  reviewedCartUpdatedAt!: string;
}

export class CheckoutDraftResultDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  shippingAddressId!: string;

  @ApiProperty({ format: 'date' })
  deliveryDate!: string;

  @ApiProperty({ enum: DELIVERY_SLOT_IDS })
  deliverySlotId!: DeliverySlotId;

  @ApiProperty({ format: 'date-time' })
  reviewedCartUpdatedAt!: string;

  @ApiProperty({ type: 'integer', minimum: 1 })
  distinctItemsCount!: number;

  @ApiProperty({ type: 'integer', minimum: 1 })
  totalQuantity!: number;

  @ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })
  originalItemsTotal!: number;

  @ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })
  payableItemsTotal!: number;

  @ApiProperty({ type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER })
  totalDiscount!: number;

  @ApiProperty({ enum: ['IRR'] })
  currency!: 'IRR';

  @ApiProperty({ format: 'date-time' })
  expiresAt!: string;
}

const CANONICAL_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const DELIVERY_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;
const REQUEST_FIELDS = [
  'shippingAddressId',
  'deliveryDate',
  'deliverySlotId',
  'reviewedCartUpdatedAt',
] as const;

// بدنه را به چهار فیلد قراردادی محدود می‌کند و زمان و شناسه‌ها را پیش از دسترسی به داده می‌سنجد.
export function parseCreateCheckoutDraftRequest(body: unknown): CreateCheckoutDraftInput {
  if (!isRecord(body) || !hasExactKeys(body, REQUEST_FIELDS)) fail();
  if (
    typeof body.shippingAddressId !== 'string' ||
    !CANONICAL_UUID_PATTERN.test(body.shippingAddressId)
  ) {
    fail(['shippingAddressId']);
  }
  if (typeof body.deliverySlotId !== 'string' || !isDeliverySlotId(body.deliverySlotId)) {
    fail(['deliverySlotId']);
  }

  return {
    shippingAddressId: body.shippingAddressId,
    deliveryDate: parseDeliveryDate(body.deliveryDate),
    deliverySlotId: body.deliverySlotId,
    reviewedCartUpdatedAt: parseReviewedCartUpdatedAt(body.reviewedCartUpdatedAt),
  };
}

// شناسهٔ Draft مسیر را پیش از هر Query به UUID استاندارد محدود می‌کند.
export function parseCheckoutDraftId(value: unknown): string {
  if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) fail(['draftId']);
  return value;
}

// تاریخ را فقط در قالب میلادی واقعی و بدون نرمال‌سازی مبهم می‌پذیرد.
function parseDeliveryDate(value: unknown): string {
  if (typeof value !== 'string') fail(['deliveryDate']);
  const match = DELIVERY_DATE_PATTERN.exec(value);
  if (match === null) fail(['deliveryDate']);
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (date.toISOString().slice(0, 10) !== value) fail(['deliveryDate']);
  return value;
}

// نسخهٔ سبد را فقط به‌شکل ISO کامل و قابل‌مقایسه با مقدار پایگاه‌داده می‌پذیرد.
function parseReviewedCartUpdatedAt(value: unknown): Date {
  if (typeof value !== 'string') fail(['reviewedCartUpdatedAt']);
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) {
    fail(['reviewedCartUpdatedAt']);
  }
  return parsed;
}

function isDeliverySlotId(value: string): value is DeliverySlotId {
  return DELIVERY_SLOT_IDS.some((slotId) => slotId === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && !Array.isArray(value) && typeof value === 'object';
}

function hasExactKeys(record: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(record);
  return keys.length === expected.length && expected.every((key) => key in record);
}

function fail(details: readonly string[] = []): never {
  throw new CheckoutDraftError('VALIDATION_FAILED', details);
}
