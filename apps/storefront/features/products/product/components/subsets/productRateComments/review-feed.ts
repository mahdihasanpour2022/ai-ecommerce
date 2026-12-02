import type { ProductReview } from '../../../interfaces/productReview';

export function mergeProductReviewPages(
  initialReviews: readonly ProductReview[],
  additionalPages: readonly (readonly ProductReview[])[],
): readonly ProductReview[] {
  const seen = new Set<string>();
  return [...initialReviews, ...additionalPages.flat()].filter((review) => {
    if (seen.has(review.id)) return false;
    seen.add(review.id);
    return true;
  });
}
