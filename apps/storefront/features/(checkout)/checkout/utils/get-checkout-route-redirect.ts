import { AppRoutes } from '../../../../constants/appRoues';

export interface CheckoutRouteValidationInput {
  readonly pathname: string;
  readonly cartExists: boolean;
  readonly isCheckoutEligible: boolean;
  readonly cartUpdatedAt: string | null;
  readonly reviewedCartUpdatedAt: string | null;
  readonly shippingAddressId: string | null;
  readonly currentAddressIds: readonly string[];
  readonly deliveryDate: string | null;
  readonly validDeliveryDates: readonly string[];
  readonly deliverySlotId: string | null;
  readonly validDeliverySlotIds: readonly string[];
}

// آخرین مرحله معتبر Checkout را با تکیه بر Cart فعلی و انتخاب‌های موقت تعیین می‌کند.
export function getCheckoutRouteRedirect({
  pathname,
  cartExists,
  isCheckoutEligible,
  cartUpdatedAt,
  reviewedCartUpdatedAt,
  shippingAddressId,
  currentAddressIds,
  deliveryDate,
  validDeliveryDates,
  deliverySlotId,
  validDeliverySlotIds,
}: CheckoutRouteValidationInput): string | null {
  if (pathname !== AppRoutes.checkoutShipping && pathname !== AppRoutes.checkoutReview) {
    return null;
  }

  const hasCurrentReviewedCart =
    cartExists &&
    isCheckoutEligible &&
    Boolean(cartUpdatedAt) &&
    reviewedCartUpdatedAt === cartUpdatedAt;

  if (!hasCurrentReviewedCart) return AppRoutes.checkoutCart;
  if (pathname === AppRoutes.checkoutShipping) return null;

  const hasValidShippingSelection =
    shippingAddressId !== null &&
    currentAddressIds.includes(shippingAddressId) &&
    deliveryDate !== null &&
    validDeliveryDates.includes(deliveryDate) &&
    deliverySlotId !== null &&
    validDeliverySlotIds.includes(deliverySlotId);

  return hasValidShippingSelection ? null : AppRoutes.checkoutShipping;
}
