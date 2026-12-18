'use client';

import { Skeleton } from '@/components/shared';
import { UiAccordion, UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useInfiniteCategories } from '@/features/shared/hooks/use-infinite-categories';
import { Category } from '@/features/shared/interfaces/category';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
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

  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>(categories?.[0]);

  const handler = (categoryId: string) => {
    const nextSearchParams = new URLSearchParams({ categories: categoryId });
    push(AppRoutes.productsWithSearchParams(nextSearchParams), { scroll: true });
  };

  if (isPending) {
    return (
      <div className="route-padding flex flex-col items-start justify-center gap-1 pt-4 pb-4">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton
            key={index}
            className="size-28! min-w-16! rounded-none! sm:size-32! sm:min-w-32!"
          />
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
    <section className="route-padding grid grid-cols-6 gap-0 pt-8 pb-10">
      <div className="col-span-2 flex flex-col items-start justify-start gap-0">
        {categories.map((category) => (
          <UiButton
            key={category.id}
            variant="style_2"
            className={twMerge(
              clsx(
                'border-border flex h-fit w-full flex-col items-start justify-center gap-1 border-r border-b px-1! py-3 first:border-t sm:gap-1 sm:px-4!',
                (category?.children.length === 0 || selectedCategory?.id !== category.id) &&
                  'border-l',
                selectedCategory?.id === category.id ? 'bg-white' : 'bg-nice-gray',
              ),
            )}

            onClick={() => setSelectedCategory(category)}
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
      {selectedCategory?.children && selectedCategory?.children.length > 0 && (
        <div className="border-border relative col-span-4 min-h-0 border-y border-l">
          <UiAccordion
            variant="style_1"
            className="absolute inset-0 overflow-y-auto py-2 pr-1 pl-2"
            allowMultiple
          >
            {selectedCategory?.children.map((category) => (
              <UiAccordion.Item id={category.id} key={category.id} variant="style_1" className="">
                <UiAccordion.Trigger id={category.id} variant="style_1" className="">
                  <div className="flex items-center justify-start gap-1">
                    {category.src && (
                      <UiImage
                        alt={category.name}
                        src={category.src}
                        className="h-6! w-6! rounded-lg bg-contain bg-center"
                        width={350}
                        height={350}
                      />
                    )}
                    {category.name}
                  </div>
                </UiAccordion.Trigger>
                <UiAccordion.Content id={category.id} variant="style_2">
                  {category.children.map((item) => (
                    <UiButton
                      key={item.id}
                      variant="style_11"
                      className={twMerge(
                        clsx('border-border h-fit w-full border-b pb-2 text-start text-xs!'),
                      )}
                      onClick={() => handler(category.id)}
                    >
                      {item.name}
                    </UiButton>
                  ))}
                </UiAccordion.Content>
              </UiAccordion.Item>
            ))}
          </UiAccordion>
        </div>
      )}
    </section>
  );
};
