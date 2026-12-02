import { validatePlainText } from '@e-commerce/plain-text-security';
import { ApiProperty } from '@nestjs/swagger';

import { ReviewError } from './review.errors.js';

export const REVIEW_TEXT_MAX_LENGTH = 200;
export const PRODUCT_DETAIL_REVIEW_PAGE_SIZE = 5;
export const REVIEW_LIST_DEFAULT_PAGE_SIZE = 10;
export const REVIEW_LIST_MAX_PAGE_SIZE = 50;

const MAX_DATABASE_INTEGER = 2_147_483_647;

const CANONICAL_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

export interface SubmitReviewInput {
  readonly text: string;
}

export interface ReviewListQuery {
  readonly page: number;
  readonly pageSize: number;
}

export class SubmitReviewRequestDto {
  @ApiProperty({
    type: String,
    description: 'Trimmed plain-text Product review without executable markup or control characters.',
    minLength: 1,
    maxLength: REVIEW_TEXT_MAX_LENGTH,
    example: 'کیفیت پارچه و دوخت محصول بسیار خوب بود.',
  })
  text!: string;
}

export class ReviewMutationDto {
  @ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })
  id!: string;

  @ApiProperty({
    type: Boolean,
    description: 'Whether the persisted review is immediately available for publication.',
    example: true,
  })
  isPublished!: true;
}

export class PublicProductReviewDto {
  @ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })
  id!: string;

  @ApiProperty({ type: String, maxLength: 50, example: 'علی' })
  firstName!: string;

  @ApiProperty({ type: String, maxLength: 50, example: 'احمدی' })
  lastName!: string;

  @ApiProperty({ type: String, minLength: 1, maxLength: REVIEW_TEXT_MAX_LENGTH })
  text!: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-02T10:30:00.000Z' })
  createdAt!: string;

  @ApiProperty({ type: Number, minimum: 1, maximum: 5, nullable: true, example: 4 })
  rating!: number | null;
}

export class PublicProductReviewListResponseDto {
  @ApiProperty({ type: () => PublicProductReviewDto, isArray: true })
  items!: PublicProductReviewDto[];

  @ApiProperty({ minimum: 1 })
  page!: number;

  @ApiProperty({
    minimum: 1,
    maximum: REVIEW_LIST_MAX_PAGE_SIZE,
    default: REVIEW_LIST_DEFAULT_PAGE_SIZE,
  })
  pageSize!: number;

  @ApiProperty({ minimum: 0 })
  totalItems!: number;

  @ApiProperty({ minimum: 0 })
  totalPages!: number;
}

// شناسه محصول را پیش از ورود به لایه دامنه به UUID استاندارد محدود می‌کند.
export function parseReviewProductId(value: unknown): string {
  if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) {
    throw new ReviewError('VALIDATION_FAILED', ['productId']);
  }
  return value;
}

export function parseReviewListQuery(query: unknown): ReviewListQuery {
  if (query === null || Array.isArray(query) || typeof query !== 'object') fail(['query']);
  const record = query as Record<string, unknown>;
  if (!Object.keys(record).every((key) => key === 'page' || key === 'pageSize')) fail(['query']);

  const page = positiveInteger(record.page, 1, MAX_DATABASE_INTEGER, 'page');
  const pageSize = positiveInteger(
    record.pageSize,
    REVIEW_LIST_DEFAULT_PAGE_SIZE,
    REVIEW_LIST_MAX_PAGE_SIZE,
    'pageSize',
  );
  if ((page - 1) * pageSize > MAX_DATABASE_INTEGER) fail(['page']);
  return { page, pageSize };
}

// متن دیدگاه را با مرز امنیتی مشترک normalize می‌کند و فقط بدنه دقیق قرارداد را می‌پذیرد.
export function parseSubmitReviewRequest(body: unknown): SubmitReviewInput {
  if (body === null || Array.isArray(body) || typeof body !== 'object') fail(['text']);

  const record = body as Record<string, unknown>;
  if (Object.keys(record).length !== 1 || !('text' in record) || typeof record.text !== 'string') {
    fail(['text']);
  }

  const result = validatePlainText(record.text);
  if (
    !result.valid ||
    Array.from(result.value).length < 1 ||
    Array.from(result.value).length > REVIEW_TEXT_MAX_LENGTH
  ) {
    fail(['text']);
  }

  return { text: result.value };
}

function fail(details: readonly string[]): never {
  throw new ReviewError('VALIDATION_FAILED', details);
}

function positiveInteger(
  value: unknown,
  fallback: number,
  maximum: number,
  field: string,
): number {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/u.test(value)) fail([field]);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > maximum) fail([field]);
  return parsed;
}
