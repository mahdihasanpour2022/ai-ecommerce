'use client';

import { normalizeHttpFailure } from '@/app/http/http-client';
import { useRemoveCartItem } from '@/features/products/product/components/subsets/cart/hooks/use-remove-cart-item';
import { useUpdateCartItem } from '@/features/products/product/components/subsets/cart/hooks/use-update-cart-item';
import type { CartItemResult } from '@/features/shared/interfaces/cart';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

type QuantityControlledCartItem = Pick<
  CartItemResult,
  'availabilityStatus' | 'cartItemId' | 'maxQuantity' | 'quantity'
>;

export function useCartItemQuantityControl(item: QuantityControlledCartItem) {
  const updateCartItem = useUpdateCartItem(item.cartItemId);
  const removeCartItem = useRemoveCartItem(item.cartItemId);
  const [optimisticQuantity, setOptimisticQuantity] = useState<number | null>(null);
  const submissionPendingRef = useRef(false);
  const isPending = updateCartItem.isPending || removeCartItem.isPending;
  const quantity = optimisticQuantity ?? item.quantity;
  const isAtStockLimit =
    item.availabilityStatus !== 'AVAILABLE' || quantity >= item.maxQuantity;

  async function runMutation(
    nextQuantity: number,
    mutation: () => Promise<{ readonly message: string }>,
  ): Promise<void> {
    if (submissionPendingRef.current) return;

    submissionPendingRef.current = true;
    setOptimisticQuantity(nextQuantity);
    try {
      const response = await mutation();
      toast.success(response.message);
    } catch (error) {
      toast.error(normalizeHttpFailure(error).message);
    } finally {
      setOptimisticQuantity(null);
      submissionPendingRef.current = false;
    }
  }

  async function increment(): Promise<void> {
    if (isPending || isAtStockLimit) return;
    await runMutation(quantity + 1, () =>
      updateCartItem.mutateAsync({ quantity: quantity + 1 }),
    );
  }

  async function decrementOrRemove(): Promise<void> {
    if (isPending || quantity < 1) return;
    if (quantity === 1) {
      await runMutation(quantity, () => removeCartItem.mutateAsync());
      return;
    }
    await runMutation(quantity - 1, () =>
      updateCartItem.mutateAsync({ quantity: quantity - 1 }),
    );
  }

  return {
    isAtStockLimit,
    isPending,
    quantity,
    onDecrementOrRemove: decrementOrRemove,
    onIncrement: increment,
  } as const;
}
