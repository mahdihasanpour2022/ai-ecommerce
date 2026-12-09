'use client';

import { StorefrontHttpError } from '@/app/http/http-client';
import { UiLoading } from '@/components/shared';
import { UiButton, UiHeading, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { useGetUserFavorites } from '@/features/(profile)/favorites/hooks/use-get-user-favorites';
import { ProductPrice } from '@/features/components/shared';
import { useRemoveFavorite } from '@/features/products/product/hooks/use-favorite';
import type { Product } from '@/interfaces/product';
import trash from '@/public/assets/profile/red-trash.webp';
import { useMemo } from 'react';
import { toast } from 'sonner';

function FavoriteCard({ product }: Readonly<{ product: Product }>) {
  const removeFavorite = useRemoveFavorite(product.id);

  const removeFromFavorites = async () => {
    if (removeFavorite.isPending) return;
    try {
      await removeFavorite.mutateFavorite();
      toast.success(`محصول «${product.name}» از علاقه‌مندی‌ها حذف شد.`);
    } catch (error) {
      toast.error(
        error instanceof StorefrontHttpError
          ? error.message
          : 'حذف محصول از علاقه‌مندی‌ها انجام نشد.',
      );
    }
  };

  return (
    <article className="border-foreground/20 relative col-span-1 flex flex-col items-start justify-start gap-1 overflow-hidden rounded-2xl border p-1">
      <UiImage
        src={product.image}
        width={300}
        height={300}
        alt={product.alt}
        className="h-auto! w-full! rounded-t-xl"
      />
      <UiSpan variant="style_8">{product.name}</UiSpan>
      <UiSpan variant="style_6" className="w-full truncate">
        {product.description}
      </UiSpan>
      <ProductPrice
        currency={product.currency}
        discount={product.discount}
        final_price={product.final_price}
        original_price={product.original_price}
        className={{ wrapper: '' }}
      />
      <UiButton
        variant="style_6"
        size="small"
        disabled={removeFavorite.isPending}
        aria-busy={removeFavorite.isPending || undefined}
        aria-label={`حذف ${product.name} از علاقه‌مندی‌ها`}
        className="absolute! top-2 right-2 rounded-lg bg-white px-1! xl:min-h-7 xl:py-0!"
        onClick={() => void removeFromFavorites()}
      >
        {removeFavorite.isPending ? (
          <UiImage
            src="/admin-loader.svg"
            width={150}
            height={150}
            alt="admin-loader"
            className="h-6! w-6! xl:h-5! xl:w-5!"
          />
        ) : (
          <UiImage
            src={trash}
            width={300}
            height={300}
            alt=""
            className="h-6! w-6! xl:h-5! xl:w-5!"
          />
        )}
      </UiButton>
    </article>
  );
}

export const Favorites = () => {
  const favoritesQuery = useGetUserFavorites();
  const favorites = useMemo(
    () => favoritesQuery.data?.pages.flatMap((page) => page.result) ?? [],
    [favoritesQuery.data?.pages],
  );
  const isFavoritesEmpty = favorites.length === 0;

  return (
    <section className="">
      <div className="flex flex-col gap-3 pb-10 sm:flex-row sm:items-center sm:justify-between">
        <UiHeading
          id="customer-favorites-title"
          // type="h2"
          variant="style_1"
          className="text-foreground border-nice-red border-b-2 pb-2 pl-2 text-lg! font-bold sm:text-2xl"
        >
          علاقمندی های من
        </UiHeading>
      </div>

      {favoritesQuery.isPending && (
        <UiLoading
          className="flex min-h-12! flex-row!"
          spinnerClassName="w-6! h-6!"
          textClassName="sm:text-sm!"
        />
      )}

      {favoritesQuery.isSuccess && isFavoritesEmpty ? (
        <div className="pb-16 text-center">
          <UiP variant="style_5" className="text-foreground/60! font-semibold">
            لیست علاقمندی های شما خالیست.
          </UiP>
        </div>
      ) : null}

      {favoritesQuery.isSuccess && !isFavoritesEmpty && (
        <div className="flex w-full flex-col gap-6">
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2! lg:grid-cols-3! xl:grid-cols-4! 2xl:grid-cols-5!">
            {favorites.map((favoriteProduct) => (
              <FavoriteCard key={favoriteProduct.id} product={favoriteProduct} />
            ))}
          </div>
          {favoritesQuery.hasNextPage ? (
            <UiButton
              variant="style_10"
              size="medium"
              loading={favoritesQuery.isFetchingNextPage}
              className="mx-auto min-w-36"
              onClick={() => void favoritesQuery.fetchNextPage()}
            >
              نمایش بیشتر
            </UiButton>
          ) : null}
        </div>
      )}
    </section>
  );
};
