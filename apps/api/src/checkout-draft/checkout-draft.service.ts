import { Injectable } from '@nestjs/common';

import type {
  CheckoutDraftResultDto,
  CreateCheckoutDraftInput,
  DeliverySlotId,
} from './checkout-draft.dto.js';
import { CheckoutDraftError } from './checkout-draft.errors.js';
import {
  CheckoutDraftRepository,
  type CheckoutDraftRecord,
} from './checkout-draft.repository.js';

const TEHRAN_TIME_ZONE = 'Asia/Tehran';
const DELIVERY_DAY_START_OFFSET = 2;
const DELIVERY_DAY_END_OFFSET = 10;

const gregorianDateFormatter = new Intl.DateTimeFormat('en-US-u-ca-gregory', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: TEHRAN_TIME_ZONE,
});

@Injectable()
export class CheckoutDraftService {
  constructor(private readonly repository: CheckoutDraftRepository) {}

  // تاریخ را با تقویم روز تهران محدود می‌کند و نتیجهٔ تراکنش را به خطای دامنه یا پاسخ امن تبدیل می‌کند.
  async create(
    customerId: string,
    input: CreateCheckoutDraftInput,
    now = new Date(),
  ): Promise<CheckoutDraftResultDto> {
    if (!isAllowedDeliveryDate(input.deliveryDate, now)) {
      throw new CheckoutDraftError('CHECKOUT_DELIVERY_DATE_INVALID', ['deliveryDate']);
    }

    const outcome = await this.repository.createValidated(customerId, input, now);
    switch (outcome.kind) {
      case 'created':
        return draftResult(outcome.draft);
      case 'address_not_found':
        throw new CheckoutDraftError('CHECKOUT_ADDRESS_NOT_FOUND');
      case 'cart_changed':
        throw new CheckoutDraftError('CHECKOUT_CART_CHANGED');
      case 'cart_empty':
        throw new CheckoutDraftError('CHECKOUT_CART_EMPTY');
      case 'cart_unavailable':
        throw new CheckoutDraftError('CHECKOUT_CART_UNAVAILABLE');
      case 'slot_full':
        throw new CheckoutDraftError('CHECKOUT_DELIVERY_SLOT_FULL');
    }
  }

  // Draft منقضی یا جایگزین‌شده را حتی برای مالک آن غیرقابل‌استفاده نگه می‌دارد.
  async getActive(
    customerId: string,
    draftId: string,
    now = new Date(),
  ): Promise<CheckoutDraftResultDto> {
    const draft = await this.repository.findOwned(customerId, draftId);
    if (draft === null) throw new CheckoutDraftError('CHECKOUT_DRAFT_NOT_FOUND');
    if (draft.expiresAt <= now) throw new CheckoutDraftError('CHECKOUT_DRAFT_EXPIRED');
    if (draft.status !== 'ACTIVE') throw new CheckoutDraftError('CHECKOUT_DRAFT_UNAVAILABLE');
    return draftResult(draft);
  }
}

// تاریخ‌های مجاز را دقیقاً از دو تا ده روز آینده بر مبنای روز محلی تهران می‌سازد.
function isAllowedDeliveryDate(value: string, now: Date): boolean {
  const parts = gregorianDateFormatter.formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((candidate) => candidate.type === type)?.value ?? '';
  const today = new Date(
    Date.UTC(Number(part('year')), Number(part('month')) - 1, Number(part('day'))),
  );
  const selected = new Date(`${value}T00:00:00.000Z`);
  const offset = Math.round((selected.getTime() - today.getTime()) / 86_400_000);
  return offset >= DELIVERY_DAY_START_OFFSET && offset <= DELIVERY_DAY_END_OFFSET;
}

// رکورد داخلی را به حداقل دادهٔ عددی و شناسه‌ای لازم برای Review و Payment محدود می‌کند.
function draftResult(draft: CheckoutDraftRecord): CheckoutDraftResultDto {
  if (draft.currency !== 'IRR') throw new Error('Persisted Checkout Draft currency is invalid.');
  if (draft.shippingAddressId === null) {
    throw new Error('Persisted Checkout Draft address is unavailable.');
  }
  return {
    id: draft.id,
    shippingAddressId: draft.shippingAddressId,
    deliveryDate: draft.deliveryDate.toISOString().slice(0, 10),
    deliverySlotId: draft.deliverySlotId as DeliverySlotId,
    reviewedCartUpdatedAt: draft.reviewedCartUpdatedAt.toISOString(),
    distinctItemsCount: draft.distinctItemsCount,
    totalQuantity: draft.totalQuantity,
    originalItemsTotal: safeMoney(draft.originalItemsTotal),
    payableItemsTotal: safeMoney(draft.payableItemsTotal),
    totalDiscount: safeMoney(draft.totalDiscount),
    currency: 'IRR',
    expiresAt: draft.expiresAt.toISOString(),
  };
}

// مبلغ پایدار را فقط در محدودهٔ صحیح و امن JSON به پاسخ عمومی وارد می‌کند.
function safeMoney(value: bigint): number {
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < 0) {
    throw new Error('Persisted Checkout Draft monetary value is invalid.');
  }
  return result;
}
