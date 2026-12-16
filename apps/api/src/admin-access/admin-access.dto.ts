import { ApiProperty } from '@nestjs/swagger';

import { normalizeIranianMobile } from '../otp/iranian-mobile.js';
import { AdminAccessError } from './admin-access.errors.js';

export type AdminAccessRole = 'ADMIN' | 'SUPER_ADMIN';

export interface CreateAdminAccessInput {
  readonly mobile: string;
  readonly firstName: string;
  readonly lastName: string;
}

export class CreateAdminAccessRequestDto {
  @ApiProperty({ example: '+989217101700' })
  mobile!: string;

  @ApiProperty({ example: 'مهدی', minLength: 1, maxLength: 50 })
  firstName!: string;

  @ApiProperty({ example: 'احمدی', minLength: 1, maxLength: 50 })
  lastName!: string;
}

export class AdminAccessResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '+989217101700' })
  mobile!: string;

  @ApiProperty({ example: 'مهدی احمدی', nullable: true })
  displayName!: string | null;

  @ApiProperty({ enum: ['ADMIN', 'SUPER_ADMIN'] })
  role!: AdminAccessRole;

  @ApiProperty({ format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ format: 'date-time', nullable: true })
  lastVisitedAt!: Date | null;
}

const PERSIAN_NAME_PATTERN = /^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]+(?:[ ‌][آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]+)*$/u;

function parsePersianName(value: unknown): string {
  if (typeof value !== 'string') fail();
  const normalized = value.trim().replace(/\s+/gu, ' ');
  if (normalized.length > 50 || !PERSIAN_NAME_PATTERN.test(normalized)) fail();
  return normalized;
}

// بدنه را exact نگه می‌دارد و موبایل را پیش از ورود به لایه persistence canonical می‌کند.
export function parseCreateAdminAccessRequest(body: unknown): CreateAdminAccessInput {
  if (body === null || Array.isArray(body) || typeof body !== 'object') fail();
  const record = body as Record<string, unknown>;
  if (
    Object.keys(record).length !== 3 ||
    typeof record.mobile !== 'string' ||
    !Object.hasOwn(record, 'firstName') ||
    !Object.hasOwn(record, 'lastName')
  ) fail();
  const mobile = normalizeIranianMobile(record.mobile);
  if (mobile === null) fail();
  return {
    mobile,
    firstName: parsePersianName(record.firstName),
    lastName: parsePersianName(record.lastName),
  };
}

export function parseAdminAccessId(value: string): string {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value)) {
    fail();
  }
  return value;
}

function fail(): never {
  throw new AdminAccessError('VALIDATION_FAILED');
}
