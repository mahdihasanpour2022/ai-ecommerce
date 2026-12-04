import type { Currency } from '@/interfaces/currency';
import type { ProductReviewPage } from './productReview';

export interface Colors {
  readonly englishColorName: string;
  readonly persianColorName: string | null;
}
export interface ProductSpecification {
  readonly title: string;
  readonly description: string;
}
export interface Image {
  readonly id: string;
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly mediaType: string;
}

export interface Variants {
  readonly id: string;
  readonly size: string | null;
  readonly color: Colors | null;
  readonly quantity: number;
  readonly isAvailable: boolean;
  readonly image: Image | null;
}

export interface Category {
  readonly id: string;
  readonly name: string;
}
export interface CategoryPath {
  readonly id: string;
  readonly name: string;
}
export interface ProductRate {
  readonly rateScore: number;
  readonly rateCount: number;
}
export interface ProductByID {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: Category;
  readonly image: string;
  readonly alt: string;
  readonly original_price: number;
  readonly final_price: number;
  readonly discount: number;
  readonly currency: Currency;
  readonly quantity: number;
  readonly isAvailable: boolean;
  readonly isFavorite: boolean;
  readonly rate: ProductRate;
  readonly reviews: ProductReviewPage;
  readonly specifications: readonly ProductSpecification[];
  readonly mainSpecs: readonly ProductSpecification[];
  readonly categoryPath: readonly CategoryPath[];
  readonly variants: readonly Variants[];
}
