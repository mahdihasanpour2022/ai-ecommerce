'use client';

import { UiLoading } from '@/components/shared';
import { UiButton, UiImage, UiLi, UiSpan, UiUl } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useGetCategories } from '@/features/shared/hooks/use-get-categories';
import hamburger from '@/public/assets/navbar/hamburger-icon.png';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { twMerge } from 'tailwind-merge';

export const NavBarDesktop = () => {
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>();

  const router = useRouter();
  const { data, isPending, isError } = useGetCategories();

  const categories = data?.result ?? [];

  const selectedCategory =
    categories.find((category) => category.id === selectedCategoryId) ??
    categories.find((category) => category.children.length > 0);

  const closeCategories = () => {
    setIsCategoriesOpen(false);
    setSelectedCategoryId(undefined);
  };

  const handler = (categoryId: string) => {
    const nextSearchParams = new URLSearchParams({ categories: categoryId });
    closeCategories();
    router.push(AppRoutes.productsWithSearchParams(nextSearchParams), { scroll: true });
  };

  return (
    <div
      className="bg-foreground/2 route-padding relative hidden h-16! gap-8 sm:flex! sm:items-center sm:justify-start sm:pt-0!"
      onMouseLeave={closeCategories}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeCategories();
      }}
    >
      <UiButton
        variant="style_2"
        size="none"
        className="flex items-end justify-start gap-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        aria-expanded={isCategoriesOpen}
        aria-controls="desktop-categories-menu"
        onMouseEnter={() => setIsCategoriesOpen(true)}
        onFocus={() => setIsCategoriesOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') closeCategories();
        }}
      >
        <UiImage
          src={hamburger}
          width={250}
          height={250}
          alt="hamburger-icon"
          className="mb-px size-8! min-w-8! object-contain opacity-60"
        />
        <UiSpan variant="style_18" className="">
          دسته بندی ها
        </UiSpan>
      </UiButton>
      <div
        id="desktop-categories-menu"
        aria-hidden={!isCategoriesOpen}
        aria-busy={isPending}
        className={`border-border/20 absolute top-16 right-24 z-40 flex max-h-70 w-fit! items-stretch! justify-start gap-0 overflow-hidden rounded-lg border bg-white px-4 py-8 shadow-sm transition-all duration-300 ease-out motion-reduce:transition-none dark:bg-gray-900 ${isCategoriesOpen ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-2 opacity-0'}`}
      >
        {isPending && (
          <div
            role="status"
            className="text-foreground/70 flex min-w-40 items-center gap-2 text-sm"
          >
            <UiLoading message="در حال دریافت دسته‌بندی‌ها…" className='flex flex-row!' spinnerClassName='w-5! h-5!' />
          </div>
        )}
        {!isPending && categories.length === 0 && (
          <UiSpan role="status" className="text-foreground/70 flex min-w-40 items-center text-sm">
            {isError ? 'دریافت دسته‌بندی‌ها ناموفق بود.' : 'دسته‌بندی‌ای برای نمایش وجود ندارد.'}
          </UiSpan>
        )}
        {!isPending && categories.length > 0 && (
          <div className="scrollbar-gray nav-scrollbar flex max-h-70 flex-col items-start justify-start gap-0 overflow-y-auto pl-1">
            {categories.map((category) => (
              <UiButton
                variant="style_2"
                size="none"
                className={twMerge(
                  clsx(
                    'border-foreground/10 text-foreground/70 w-full border-r border-b px-2 py-4 text-start text-sm first:border-t focus-visible:outline-2 focus-visible:-outline-offset-2',
                    selectedCategory?.id === category.id ? 'bg-white' : 'bg-foreground/5',
                  ),
                )}
                onMouseEnter={() => setSelectedCategoryId(category.id)}
                onFocus={() => setSelectedCategoryId(category.id)}
                onClick={() => handler(category.id)}
                key={category.id}
              >
                {category.name}
              </UiButton>
            ))}
          </div>
        )}
        {!isPending && selectedCategory && selectedCategory.children.length > 0 && (
          <div className="scrollbar-gray nav-scrollbar border-border flex max-h-70 w-fit flex-col content-start items-start justify-start gap-2 overflow-y-auto border-t px-2 py-2">
            {selectedCategory.children.map((subCategory) => (
              <div className="border-border w-60 shrink-0 border-b" key={subCategory.id}>
                <UiButton
                  variant="style_2"
                  size="none"
                  className="text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                  onClick={() => handler(subCategory.id)}
                >
                  <UiSpan
                    variant="style_2"
                    className="text-foreground/40! border-nice-red mr-2 w-24 border-r-2 py-0! pr-1"
                  >
                    {subCategory.name}
                  </UiSpan>
                </UiButton>
                <UiUl className="gap-3! py-2 pr-3" variant="style_2">
                  {subCategory.children?.map((child) => (
                    <UiLi key={child.id} variant="style_2">
                      <UiButton
                        variant="style_2"
                        size="none"
                        className="text-foreground/70 text-start text-sm underline focus-visible:outline-2 focus-visible:outline-offset-2"
                        onClick={() => handler(child.id)}
                      >
                        {child.name}
                      </UiButton>
                    </UiLi>
                  ))}
                </UiUl>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
