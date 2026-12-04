import type { ApiResponse } from '@/app/http/api-response';
import type { Image as PublicProductImage } from '@/features/products/product/interfaces/productById';

export type CartAvailabilityStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'INACTIVE';

export interface CartItemResult {
  readonly cartItemId: string;
  readonly productId: string;
  readonly variantId: string;
  readonly name: string;
  readonly description: string | null;
  readonly mainImage: PublicProductImage | null;
  readonly sku: string;
  readonly color: string | null;
  readonly size: string | null;
  readonly specifications: Readonly<Record<string, unknown>>;
  readonly quantity: number;
  readonly maxQuantity: number;
  readonly originalUnitPrice: number;
  readonly payableUnitPrice: number;
  readonly unitDiscount: number;
  readonly originalLineTotal: number;
  readonly payableLineTotal: number;
  readonly lineDiscount: number;
  readonly currency: 'IRR';
  readonly availabilityStatus: CartAvailabilityStatus;
}

export interface CartResult {
  readonly items: readonly CartItemResult[];
  readonly distinctItemsCount: number;
  readonly totalQuantity: number;
  readonly originalItemsTotal: number;
  readonly payableItemsTotal: number;
  readonly totalDiscount: number;
  readonly currency: 'IRR';
  readonly isCheckoutEligible: boolean;
  readonly updatedAt: string;
}

export interface CartIndicatorResult {
  readonly totalQuantity: number;
}

export interface AddCartItemInput {
  readonly variantId: string;
  readonly quantity: number;
}

export interface UpdateCartItemInput {
  readonly quantity: number;
}

export type CartResponse = ApiResponse<null, CartResult, null>;
export type CartIndicatorResponse = ApiResponse<null, CartIndicatorResult, null>;
