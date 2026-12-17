import { ApiProperty } from '@nestjs/swagger';

import { ProductImageMediaType } from '../generated/prisma/enums.js';
import { PublicProductReviewListResponseDto } from '../review/review.dto.js';
import { normalizeSingleLine, ProductRateDto, ProductSpecificationDto } from './product.dto.js';
import { ProductError } from './product.errors.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const PRODUCT_TAG_PATTERN = /^[a-z]+(?:_[a-z]+)*$/u;
const MAX_DATABASE_INTEGER = 2_147_483_647;
const MAX_PRODUCT_SPECIFICATIONS = 30;
const MAX_MAIN_PRODUCT_SPECIFICATIONS = 3;
const MAX_FILTER_VALUES = 50;

export interface PublicProductListQuery {
  readonly page: number;
  readonly pageSize: number;
  readonly name?: string;
  readonly categories?: readonly string[];
  readonly tags?: readonly string[];
  readonly colorKey?: string;
  readonly sizeKey?: string;
  readonly minimumPriceRial?: bigint;
  readonly maximumPriceRial?: bigint;
}

export class PublicProductPriceRangeDto {
  @ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })
  minimumPriceRial!: number;

  @ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })
  maximumPriceRial!: number;
}

export class PublicCategoryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ minLength: 1, maxLength: 120 })
  name!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: '/api/v1/catalog/category-images/00000000-0000-4000-8000-000000000000/content',
  })
  src!: string | null;

  @ApiProperty({ type: () => PublicCategoryDto, isArray: true })
  children!: PublicCategoryDto[];
}

export class PublicCategoryPageDto {
  @ApiProperty({ type: () => PublicCategoryDto, isArray: true })
  items!: PublicCategoryDto[];

  @ApiProperty({ minimum: 1 })
  page!: number;

  @ApiProperty({ minimum: 1, maximum: 60, default: 10 })
  pageSize!: number;

  @ApiProperty({ minimum: 0 })
  totalItems!: number;

  @ApiProperty({ minimum: 0 })
  totalPages!: number;
}

export function parsePublicCategoryPageQuery(query: unknown) {
  if (query === null || Array.isArray(query) || typeof query !== 'object') fail();
  const record = query as Record<string, unknown>;
  if (Object.keys(record).some((key) => key !== 'page' && key !== 'pageSize')) fail();
  const page = positiveInteger(record.page, 1);
  const pageSize = positiveInteger(record.pageSize, 10, 60);
  if ((page - 1) * pageSize > MAX_DATABASE_INTEGER) fail(['page']);
  return { page, pageSize };
}

export class PublicProductCategoryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ minLength: 1, maxLength: 120 })
  name!: string;
}

export class PublicProductImageDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({
    example: '/api/v1/catalog/product-images/00000000-0000-4000-8000-000000000000/content',
  })
  url!: string;

  @ApiProperty({ minimum: 1, maximum: 8192 })
  width!: number;

  @ApiProperty({ minimum: 1, maximum: 8192 })
  height!: number;

  @ApiProperty({ enum: ProductImageMediaType })
  mediaType!: ProductImageMediaType;
}

export class PublicProductSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ minLength: 1, maxLength: 200 })
  name!: string;

  @ApiProperty({ minLength: 1, maxLength: 5000 })
  description!: string;

  @ApiProperty({ type: () => PublicProductCategoryDto })
  category!: PublicProductCategoryDto;

  @ApiProperty({
    example: '/api/v1/catalog/product-images/00000000-0000-4000-8000-000000000000/content',
  })
  image!: string;

  @ApiProperty({ minLength: 1, maxLength: 200 })
  alt!: string;

  @ApiProperty({ minimum: 10, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 10 })
  original_price!: number;

  @ApiProperty({ minimum: 0, maximum: Number.MAX_SAFE_INTEGER })
  final_price!: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  discount!: number;

  @ApiProperty({ enum: ['IRR', 'IRT'], example: 'IRR' })
  currency!: 'IRR' | 'IRT';

  @ApiProperty({ minimum: 0, maximum: MAX_DATABASE_INTEGER })
  quantity!: number;

  @ApiProperty()
  isAvailable!: boolean;

  @ApiProperty({ type: () => ProductRateDto, example: { rateScore: 4.3, rateCount: 12 } })
  rate!: ProductRateDto;
}

export class PublicProductColorNameDto {
  @ApiProperty({ minLength: 1, maxLength: 80, nullable: true, example: 'آبی' })
  persianColorName!: string | null;

  @ApiProperty({ minLength: 1, maxLength: 80, example: 'blue' })
  englishColorName!: string;
}

export class PublicProductVariantDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ minLength: 1, maxLength: 80, nullable: true, example: 'lg' })
  size!: string | null;

  @ApiProperty({ type: () => PublicProductColorNameDto, nullable: true })
  color!: PublicProductColorNameDto | null;

  @ApiProperty({ minimum: 0, maximum: MAX_DATABASE_INTEGER })
  quantity!: number;

  @ApiProperty()
  isAvailable!: boolean;

  @ApiProperty({ type: () => PublicProductImageDto, nullable: true })
  image!: PublicProductImageDto | null;
}

export class PublicProductDetailDto extends PublicProductSummaryDto {
  @ApiProperty({
    description: 'Whether the authenticated Customer has favorited this Product; false for guests.',
    example: false,
  })
  isFavorite!: boolean;

  @ApiProperty({ type: () => PublicProductCategoryDto, isArray: true, maxItems: 6 })
  categoryPath!: PublicProductCategoryDto[];

  @ApiProperty({ type: () => PublicProductVariantDto, isArray: true, minItems: 1 })
  variants!: PublicProductVariantDto[];

  @ApiProperty({
    type: () => ProductSpecificationDto,
    isArray: true,
    maxItems: MAX_PRODUCT_SPECIFICATIONS,
    example: [
      { title: 'جنس پارچه', description: 'نخ پنبه' },
      { title: 'نوع یقه', description: 'گرد' },
    ],
  })
  specifications!: ProductSpecificationDto[];

  @ApiProperty({
    type: () => ProductSpecificationDto,
    isArray: true,
    maxItems: MAX_MAIN_PRODUCT_SPECIFICATIONS,
    example: [{ title: 'جنس پارچه', description: 'نخ پنبه' }],
  })
  mainSpecs!: ProductSpecificationDto[];

  @ApiProperty({ type: () => PublicProductReviewListResponseDto })
  reviews!: PublicProductReviewListResponseDto;
}

export class PublicProductListResponseDto {
  @ApiProperty({ type: () => PublicProductSummaryDto, isArray: true })
  items!: PublicProductSummaryDto[];

  @ApiProperty({ minimum: 1 })
  page!: number;

  @ApiProperty({ minimum: 1, maximum: 60, default: 24 })
  pageSize!: number;

  @ApiProperty({ minimum: 0 })
  totalItems!: number;

  @ApiProperty({ minimum: 0 })
  totalPages!: number;
}

export function parsePublicProductListQuery(query: unknown): PublicProductListQuery {
  if (query === null || Array.isArray(query) || typeof query !== 'object') fail();
  const record = query as Record<string, unknown>;
  if (
    !Object.keys(record).every((key) =>
      [
        'page',
        'pageSize',
        'name',
        'categories',
        'tags',
        'color',
        'size',
        'minimumPriceRial',
        'maximumPriceRial',
      ].includes(key),
    )
  ) {
    fail();
  }
  const page = positiveInteger(record.page, 1);
  const pageSize = positiveInteger(record.pageSize, 24, 60);
  const name = 'name' in record ? publicProductNameSearch(record.name) : undefined;
  const colorKey = 'color' in record ? publicProductColorKey(record.color) : undefined;
  const sizeKey = 'size' in record ? publicProductOptionKey(record.size, 'size') : undefined;
  const minimumPriceRial = publicProductPrice(record.minimumPriceRial, 'minimumPriceRial');
  const maximumPriceRial = publicProductPrice(record.maximumPriceRial, 'maximumPriceRial');
  if (
    minimumPriceRial !== undefined &&
    maximumPriceRial !== undefined &&
    minimumPriceRial > maximumPriceRial
  ) {
    fail(['minimumPriceRial', 'maximumPriceRial']);
  }
  if ((page - 1) * pageSize > MAX_DATABASE_INTEGER) fail(['page']);
  return {
    page,
    pageSize,
    ...(name === undefined ? {} : { name }),
    ...(colorKey === undefined ? {} : { colorKey }),
    ...(sizeKey === undefined ? {} : { sizeKey }),
    ...(minimumPriceRial === undefined ? {} : { minimumPriceRial }),
    ...(maximumPriceRial === undefined ? {} : { maximumPriceRial }),
    ...('categories' in record
      ? {
          categories: parseFilterArray(record.categories, 'categories', (value) =>
            publicCatalogUuid(value, 'categories'),
          ),
        }
      : {}),
    ...('tags' in record ? { tags: parseFilterArray(record.tags, 'tags', publicProductTag) } : {}),
  };
}

function publicProductPrice(value: unknown, field: string): bigint | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^(?:0|[1-9][0-9]*)$/u.test(value)) fail([field]);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) fail([field]);
  return BigInt(parsed);
}

function publicProductColorKey(value: unknown): string {
  return publicProductOptionKey(value, 'color');
}

function publicProductOptionKey(value: unknown, field: 'color' | 'size'): string {
  return normalizeSingleLine(value, field, 80).toUpperCase().toLowerCase();
}

function publicProductNameSearch(value: unknown): string {
  if (typeof value !== 'string') fail(['name']);
  const normalized = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  return normalized === '' ? '' : normalizeSingleLine(normalized, 'name', 200);
}

function parseFilterArray(
  value: unknown,
  field: string,
  parse: (item: unknown) => string,
): readonly string[] {
  const values = Array.isArray(value) ? value : [value];
  if (values.length === 0 || values.length > MAX_FILTER_VALUES) fail([field]);
  return [...new Set(values.map(parse))];
}

function publicProductTag(value: unknown): string {
  if (typeof value !== 'string') fail(['tags']);
  const tag = value.normalize('NFKC').trim().toLowerCase();
  if (!PRODUCT_TAG_PATTERN.test(tag) || tag.length > 80) fail(['tags']);
  return tag;
}

export function publicCatalogUuid(value: unknown, field: string): string {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) fail([field]);
  return value;
}

function positiveInteger(value: unknown, fallback: number, maximum?: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value)) fail();
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || (maximum !== undefined && parsed > maximum)) fail();
  return parsed;
}

function fail(details: readonly string[] = []): never {
  throw new ProductError('VALIDATION_FAILED', details);
}
