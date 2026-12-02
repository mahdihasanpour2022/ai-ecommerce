export interface ProductReview {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly text: string;
  readonly createdAt: string;
  readonly rating: number | null;
}

export interface ProductReviewPage {
  readonly items: readonly ProductReview[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
}
