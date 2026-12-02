import { Injectable } from '@nestjs/common';

import {
  PRODUCT_DETAIL_REVIEW_PAGE_SIZE,
  type PublicProductReviewDto,
  type PublicProductReviewListResponseDto,
  type ReviewListQuery,
} from './review.dto.js';
import { ReviewError } from './review.errors.js';
import { ReviewRepository } from './review.repository.js';

@Injectable()
export class ReviewQueryService {
  constructor(private readonly repository: ReviewRepository) {}

  async publicPage(
    productId: string,
    query: ReviewListQuery,
  ): Promise<PublicProductReviewListResponseDto> {
    if (!(await this.repository.publicProductExists(productId))) {
      throw new ReviewError('PRODUCT_NOT_FOUND');
    }
    return this.pageForKnownActiveProduct(productId, query);
  }

  initialProductPage(productId: string): Promise<PublicProductReviewListResponseDto> {
    return this.pageForKnownActiveProduct(productId, {
      page: 1,
      pageSize: PRODUCT_DETAIL_REVIEW_PAGE_SIZE,
    });
  }

  private async pageForKnownActiveProduct(
    productId: string,
    query: ReviewListQuery,
  ): Promise<PublicProductReviewListResponseDto> {
    const result = await this.repository.list(productId, query);
    return {
      items: result.rows.map<PublicProductReviewDto>((review) => ({
        id: review.id,
        firstName: review.customer.firstName,
        lastName: review.customer.lastName,
        text: review.text,
        createdAt: review.createdAt.toISOString(),
        rating: review.customer.ratings[0]?.score ?? null,
      })),
      page: query.page,
      pageSize: query.pageSize,
      totalItems: result.totalItems,
      totalPages: Math.ceil(result.totalItems / query.pageSize),
    };
  }
}
