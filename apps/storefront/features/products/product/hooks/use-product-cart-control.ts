'use client';

import { normalizeHttpFailure } from '@/app/http/http-client';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { showGuestShopCartModal } from '@/features/products/product/components/modals/shopCart/guest-shop-cart-modal-controller';
import { useAddCartItem } from '@/features/products/product/components/subsets/cart/hooks/use-add-cart-item';
import { useGetCart } from '@/features/products/product/components/subsets/cart/hooks/use-get-cart';
import { useRemoveCartItem } from '@/features/products/product/components/subsets/cart/hooks/use-remove-cart-item';
import { useUpdateCartItem } from '@/features/products/product/components/subsets/cart/hooks/use-update-cart-item';
import type { ProductByID, Variants } from '@/features/products/product/interfaces/productById';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

interface ProductCartControlInput {
  readonly currentProduct: ProductByID;
  readonly selectedVariant: Variants | undefined;
}

export function useProductCartControl({
  currentProduct,
  selectedVariant,
}: ProductCartControlInput) {
  const authStatus = useCustomerAuthStore((state) => state.status);
  const cart = useGetCart(authStatus === 'authenticated');
  const addCartItem = useAddCartItem();
  const cartItem = cart.data?.singleResult.items.find(
    (item) => item.variantId === selectedVariant?.id,
  );
  const updateCartItem = useUpdateCartItem(cartItem?.cartItemId ?? '');
  const removeCartItem = useRemoveCartItem(cartItem?.cartItemId ?? '');
  const [optimisticState, setOptimisticState] = useState<{
    readonly quantity: number;
    readonly variantId: string;
  } | null>(null);
  const submissionPendingRef = useRef(false);
  const selectedVariantIsValid =
    Boolean(selectedVariant?.id.trim()) &&
    currentProduct.variants.some((variant) => variant.id === selectedVariant?.id);
  const isPending = addCartItem.isPending || updateCartItem.isPending || removeCartItem.isPending;
  const optimisticQuantity =
    optimisticState?.variantId === selectedVariant?.id ? optimisticState?.quantity : null;
  const quantity = optimisticQuantity ?? cartItem?.quantity ?? 0;
  const availableQuantity = selectedVariant?.quantity ?? 0;
  const isAtStockLimit = quantity >= availableQuantity;
  const interactionDisabled =
    authStatus === 'loading' ||
    authStatus === 'unavailable' ||
    (authStatus === 'authenticated' && cart.isPending) ||
    isPending;
  const actionDisabled =
    interactionDisabled ||
    !selectedVariantIsValid ||
    selectedVariant?.isAvailable !== true ||
    availableQuantity < 1;

  async function runOptimisticMutation(
    nextQuantity: number,
    mutation: () => Promise<{ readonly message: string }>,
  ): Promise<void> {
    if (submissionPendingRef.current || !selectedVariant) return;

    submissionPendingRef.current = true;
    setOptimisticState({ quantity: nextQuantity, variantId: selectedVariant.id });
    try {
      const response = await mutation();
      toast.success(response.message);
    } catch (error) {
      toast.error(normalizeHttpFailure(error).message);
    } finally {
      setOptimisticState(null);
      submissionPendingRef.current = false;
    }
  }

  async function add(): Promise<void> {
    if (actionDisabled || !selectedVariant) return;
    if (authStatus === 'anonymous') {
      showGuestShopCartModal();
      return;
    }
    if (authStatus !== 'authenticated') return;

    await runOptimisticMutation(1, () =>
      addCartItem.mutateAsync({ variantId: selectedVariant.id, quantity: 1 }),
    );
  }

  async function increment(): Promise<void> {
    if (actionDisabled || isAtStockLimit || !cartItem) return;
    await runOptimisticMutation(quantity + 1, () =>
      updateCartItem.mutateAsync({ quantity: quantity + 1 }),
    );
  }

  async function decrementOrRemove(): Promise<void> {
    if (interactionDisabled || !cartItem || quantity < 1) return;
    if (quantity === 1) {
      await runOptimisticMutation(0, () => removeCartItem.mutateAsync());
      return;
    }

    await runOptimisticMutation(quantity - 1, () =>
      updateCartItem.mutateAsync({ quantity: quantity - 1 }),
    );
  }

  return {
    actionDisabled,
    add,
    decrementOrRemove,
    increment,
    isAtStockLimit,
    isPending,
    quantity,
  } as const;
}
