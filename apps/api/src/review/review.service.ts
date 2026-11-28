import { Injectable } from '@nestjs/common';

import { PurchaseEligibilityService } from '../order/purchase-eligibility.service.js';
import type { ReviewMutationDto, SubmitReviewInput } from './review.dto.js';
import { mapReviewPersistenceError, ReviewError } from './review.errors.js';
import { ReviewRepository } from './review.repository.js';

@Injectable()
export class ReviewService {
  constructor(
    private readonly repository: ReviewRepository,
    private readonly purchaseEligibility: PurchaseEligibilityService,
  ) {}

  // درست پیش از درج، وجود محصول و خرید معتبر مشتری احراز‌شده را از داده‌های پایدار بازبینی می‌کند.
  async submit(
    customerId: string,
    productId: string,
    input: SubmitReviewInput,
  ): Promise<ReviewMutationDto> {
    if (!(await this.repository.productExists(productId))) {
      throw new ReviewError('PRODUCT_NOT_FOUND');
    }
    if (!(await this.purchaseEligibility.canCustomerUsePurchasedProduct(customerId, productId))) {
      throw new ReviewError('PRODUCT_NOT_PURCHASED');
    }

    try {
      return await this.repository.create(customerId, productId, input.text);
    } catch (error) {
      throw mapReviewPersistenceError(error) ?? error;
    }
  }
}
