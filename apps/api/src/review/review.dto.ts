import { validatePlainText } from '@e-commerce/plain-text-security';
import { ApiProperty } from '@nestjs/swagger';

import { ReviewError } from './review.errors.js';

export const REVIEW_TEXT_MAX_LENGTH = 200;

const CANONICAL_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

export interface SubmitReviewInput {
  readonly text: string;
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

// شناسه محصول را پیش از ورود به لایه دامنه به UUID استاندارد محدود می‌کند.
export function parseReviewProductId(value: unknown): string {
  if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) {
    throw new ReviewError('VALIDATION_FAILED', ['productId']);
  }
  return value;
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
