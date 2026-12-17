import { UiButton, UiImage, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';

import { Skeleton } from '@/components/shared';
import { useGetCategories } from '@/features/shared/hooks/use-get-categories';
import { useRouter } from 'nextjs-toploader/app';
import { useMemo } from 'react';

export const Categories = () => {
  const router = useRouter();
  const { data, isPending, isLoading } = useGetCategories();

  const categories = useMemo(() => {
    return data?.result ?? [];
  }, [data?.result]);

  const handler = (categoryId: string) => {
    const nextSearchParams = new URLSearchParams({ categories: categoryId });
    router.push(AppRoutes.productsWithSearchParams(nextSearchParams), { scroll: true });
  };

  if (isPending || isLoading || categories.length === 0) {
    return (
      <div className="flex items-center justify-center gap-4 pt-4">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-16! w-16! rounded-lg sm:h-24! sm:w-24!" />
        ))}
      </div>
    );
  }

  return (
    <div className="route-padding w-full pt-3 sm:gap-3">
      <div className="flex w-full flex-nowrap items-center justify-center gap-0! overflow-x-auto sm:pb-2">
        {categories.map((category) => (
          <UiButton
            key={category.id}
            className="flex h-fit w-fit! flex-col items-center justify-center gap-0 px-2! sm:gap-1 sm:px-4! border! border-border-foreground"
            onClick={() => handler(category.id)}
          >
            <UiImage
              alt={category.name}
              src={category.src}
              className="border-border size-12! min-w-12! shrink-0 rounded-full border bg-contain bg-center p-px sm:size-24! sm:min-w-24! sm:p-0"
              width={350}
              height={350}
            />
            <UiSpan variant="style_2" className="">
              {category.name}
            </UiSpan>
          </UiButton>
        ))}
      </div>
    </div>
  );
};
