import { Injectable } from '@nestjs/common';

import { PurchaseEligibilityService } from '../order/purchase-eligibility.service.js';
import type {
  RatingEligibilityDto,
  RatingMutationDto,
  SubmitRatingInput,
} from './rating.dto.js';
import { RatingError } from './rating.errors.js';
import { RatingRepository } from './rating.repository.js';

@Injectable()
export class RatingService {
  constructor(
    private readonly repository: RatingRepository,
    private readonly purchaseEligibility: PurchaseEligibilityService,
  ) {}

  // صلاحیت امتیاز و دیدگاه را از یک حقیقت خرید و وضعیت شخصی همان مشتری می‌سازد.
  async eligibility(customerId: string, productId: string): Promise<RatingEligibilityDto> {
    const state = await this.repository.customerProductState(customerId, productId);
    if (!state.productExists) {
      throw new RatingError('PRODUCT_NOT_FOUND');
    }

    const hasPurchased = await this.purchaseEligibility.canCustomerUsePurchasedProduct(
      customerId,
      productId,
    );

    return {
      canRate: hasPurchased,
      myRate: state.myRate,
      canReview: hasPurchased,
      myReview: state.myReview,
    };
  }

  // پیش از upsert، وجود محصول و خرید معتبر همان مشتری احراز‌شده را دوباره از داده‌های پایدار می‌سنجد.
  async submit(
    customerId: string,
    productId: string,
    input: SubmitRatingInput,
  ): Promise<RatingMutationDto> {
    if (!(await this.repository.productExists(productId))) {
      throw new RatingError('PRODUCT_NOT_FOUND');
    }
    if (!(await this.purchaseEligibility.canCustomerUsePurchasedProduct(customerId, productId))) {
      throw new RatingError('PRODUCT_NOT_PURCHASED');
    }
    return this.repository.save(customerId, productId, input.score);
  }
}
