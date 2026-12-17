'use client';

import { Skeleton } from '@/components/shared';
import { UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useInfiniteCategories } from '@/features/shared/hooks/use-infinite-categories';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { twMerge } from 'tailwind-merge';

export const Categories = () => {
  const { push } = useRouter();
  const {
    data,
    isPending,
    isLoadingError,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    refetch,
    loadMoreRef,
  } = useInfiniteCategories();
  const categories = data?.pages.flatMap((page) => page.result) ?? [];

  const handler = (categoryId: string) => {
    const nextSearchParams = new URLSearchParams({ categories: categoryId });
    push(AppRoutes.productsWithSearchParams(nextSearchParams), { scroll: true });
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center gap-4 pt-4">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-16! w-16! rounded-lg sm:h-24! sm:w-24!" />
        ))}
      </div>
    );
  }

  if (isLoadingError) {
    return (
      <div className="route-padding py-8">
        <UiButton onClick={() => void refetch()}>تلاش دوباره برای دریافت دسته‌بندی‌ها</UiButton>
      </div>
    );
  }

  if (categories.length === 0) {
    return <UiP className="route-padding py-8">دسته‌بندی‌ای پیدا نشد.</UiP>;
  }

  return (
    <section className="route-padding grid grid-cols-10 pt-8 pb-10">
      <div className="col-span-3 flex flex-col items-start justify-start gap-0 sm:col-span-2 xl:col-span-1">
        {categories.map((category, index) => (
          <UiButton
            key={category.id}
            variant="style_2"
            className={twMerge(
              clsx(
                'border-border bg-nice-gray flex h-fit w-28 flex-col items-start justify-center gap-1 border-x border-b px-1! py-3 sm:gap-1 sm:px-4!',
                index === 0 && 'border-t',
              ),
            )}
            onClick={() => handler(category.id)}
          >
            {category.src && (
              <UiImage
                alt=""
                src={category.src}
                className="h-8! w-8! rounded-lg bg-contain bg-center sm:h-12! sm:w-12!"
                width={350}
                height={350}
              />
            )}
            <UiSpan variant="style_6" className="w-full truncate text-start">
              {category.name}
            </UiSpan>
          </UiButton>
        ))}
        {isFetchNextPageError ? (
          <UiButton className="w-28 whitespace-normal" onClick={() => void fetchNextPage()}>
            تلاش دوباره
          </UiButton>
        ) : (
          (hasNextPage || isFetchingNextPage) && (
            <div
              ref={loadMoreRef}
              className="flex min-h-12 w-28 items-center justify-center py-2"
              role="status"
            >
              {isFetchingNextPage && (
                <>
                  <UiSpan
                    aria-hidden="true"
                    className="border-foreground/20 border-t-nice-red size-6 animate-spin rounded-full border-2"
                  />
                  <UiSpan className="sr-only">در حال دریافت دسته‌بندی‌های بیشتر…</UiSpan>
                </>
              )}
            </div>
          )
        )}
      </div>
    </section>
  );
};
