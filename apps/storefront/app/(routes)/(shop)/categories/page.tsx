import { UiLoading } from '@/components/shared';
import { Categories } from '@/features/categories/components/categories';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'دسته بندی ها',
  description: 'نمایش دسته بندی های محصولات',
};

const CategoriesPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <Categories />
    </Suspense>
  );
};

export default CategoriesPage;
