import { ApiProperty } from '@nestjs/swagger';

import { RatingError } from './rating.errors.js';

const CANONICAL_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

export interface SubmitRatingInput {
  readonly score: number;
}

export class SubmitRatingRequestDto {
  @ApiProperty({
    type: 'integer',
    description: 'Whole-number Customer score from one through five.',
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  score!: number;
}

export class RatingMutationDto {
  @ApiProperty({ format: 'uuid', example: '11111111-1111-4111-8111-111111111111' })
  productId!: string;

  @ApiProperty({
    type: 'integer',
    description: 'Persisted score after the atomic create or update.',
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  score!: number;
}

export class RatingEligibilityDto {
  @ApiProperty({
    type: Boolean,
    description: 'Whether current retained Order history permits this Customer to rate the Product.',
    example: true,
  })
  canRate!: boolean;

  @ApiProperty({
    type: 'integer',
    description: 'Current Customer score, or null when no rating has been persisted.',
    minimum: 1,
    maximum: 5,
    nullable: true,
    example: 4,
  })
  myRate!: number | null;

  @ApiProperty({
    type: Boolean,
    description: 'Whether current retained Order history permits this Customer to review the Product.',
    example: true,
  })
  canReview!: boolean;

  @ApiProperty({
    type: String,
    description: 'Current Customer plain-text review, or null when no review has been persisted.',
    maxLength: 200,
    nullable: true,
    example: 'کیفیت پارچه و دوخت محصول بسیار خوب بود.',
  })
  myReview!: string | null;
}

// شناسهٔ محصول را پیش از رسیدن به لایهٔ داده به UUID استاندارد محدود می‌کند.
export function parseRatingProductId(value: unknown): string {
  if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) {
    throw new RatingError('VALIDATION_FAILED', ['productId']);
  }
  return value;
}

// بدنه را فقط با یک امتیاز صحیح در بازهٔ مجاز به ورودی دامنه تبدیل می‌کند.
export function parseSubmitRatingRequest(body: unknown): SubmitRatingInput {
  if (body === null || Array.isArray(body) || typeof body !== 'object') fail(['score']);
  const record = body as Record<string, unknown>;
  if (
    Object.keys(record).length !== 1 ||
    !('score' in record) ||
    !Number.isInteger(record.score) ||
    (record.score as number) < 1 ||
    (record.score as number) > 5
  ) {
    fail(['score']);
  }
  return { score: record.score as number };
}

function fail(details: readonly string[]): never {
  throw new RatingError('VALIDATION_FAILED', details);
}
