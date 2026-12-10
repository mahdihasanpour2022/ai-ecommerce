'use client';

import { shoppingModalRegistrations } from '@/features/(checkout)/shopping/components/modals/modal-registry';
import { customerAddressModalRegistrations } from '@/features/(profile)/address/components/modal-registry';
import { customerAuthModalRegistrations } from '@/features/customer-auth/components/modals/modal-registry';
import { productModalRegistrations } from '@/features/products/product/components/modals/modal-registry';
import { ModalContainer, Reoverlay } from 'reoverlay';

Reoverlay.config([
  ...customerAddressModalRegistrations,
  ...shoppingModalRegistrations,
  ...customerAuthModalRegistrations,
  ...productModalRegistrations,
]);

// تنها Container سراسری Storefront را برای Modalهای نام‌دار فراهم می‌کند.
export function StorefrontModalContainer() {
  return <ModalContainer />;
}
