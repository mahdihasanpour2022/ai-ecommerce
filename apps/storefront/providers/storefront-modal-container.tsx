'use client';

import { customerAuthModalRegistrations } from '@/features/customer-auth/components/modals/modal-registry';
import { productModalRegistrations } from '@/features/products/product/components/modals/modal-registry';
import { ModalContainer, Reoverlay } from 'reoverlay';

Reoverlay.config([
  ...customerAuthModalRegistrations,
  ...productModalRegistrations,
]);

// تنها Container سراسری Storefront را برای Modalهای نام‌دار فراهم می‌کند.
export function StorefrontModalContainer() {
  return <ModalContainer />;
}
