import type { PaginatedApiResponse } from '@/app/http/api-response';
import type { Product } from '@/interfaces/product';

export type FavoritesResponse = PaginatedApiResponse<readonly Product[]>;
