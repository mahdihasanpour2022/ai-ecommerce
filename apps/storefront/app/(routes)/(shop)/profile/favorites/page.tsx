import { UiLoading } from '@/components/shared';
import { Favorites } from '@/features/(profile)/favorites/components/favorites';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'علاقمندی ها',
  description: 'محصولات مورد علاقه شما',
};

const FavoritesPage = () => {
  return (
    <Suspense fallback={<UiLoading />}>
      <Favorites />
    </Suspense>
  );
};

export default FavoritesPage;
