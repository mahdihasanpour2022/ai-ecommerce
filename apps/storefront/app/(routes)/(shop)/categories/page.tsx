import { UiLoading } from '@/components/shared';
import { Categories } from '@/features/categories/components/categories';
import { CategoriesViewportGuard } from '@/features/categories/components/categories-viewport-guard';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'دسته بندی ها',
  description: 'نمایش دسته بندی های محصولات',
};

const CategoriesPage = () => {
  return (
    <CategoriesViewportGuard>
      <Suspense fallback={<UiLoading />}>
        <Categories />
      </Suspense>
    </CategoriesViewportGuard>
  );
};

export default CategoriesPage;
