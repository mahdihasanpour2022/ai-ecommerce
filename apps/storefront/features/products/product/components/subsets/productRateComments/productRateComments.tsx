import type { UserCommentProduct } from '@/features/products/product/components/modals/comment/user-comment-modal-controller';
import type { ProductRate } from '@/features/products/product/interfaces/productById';
import type { ProductReviewPage } from '@/features/products/product/interfaces/productReview';
import { ProductRatingPanel } from './subsets/productRatingPanel';
import { ProductReviewsPanel } from './subsets/productReviewsPanel';

interface ProductRateCommentsProps {
  readonly product: UserCommentProduct;
  readonly rate: ProductRate;
  readonly initialReviews: ProductReviewPage;
}

export const ProductRateComments = ({
  product,
  rate,
  initialReviews,
}: ProductRateCommentsProps) => {
  return (
    <section className="flex w-full flex-col items-start justify-start gap-4 pt-6 pb-4">
      <h2 className="text-foreground/80 border-nice-red w-fit border-b-2 px-1 pb-1 text-lg font-bold">
        امتیاز و دیدگاه کاربران
      </h2>
      <div className="flex w-full flex-col items-stretch justify-between gap-2 lg:flex-row">
        <ProductRatingPanel product={product} rate={rate} />
        <ProductReviewsPanel productId={product.id} initialReviews={initialReviews} />
      </div>
    </section>
  );
};
