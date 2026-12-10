import { validatePlainText } from '@e-commerce/plain-text-security';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { CustomerAddressError } from './customer-address.errors.js';

export const CUSTOMER_ADDRESS_TITLE_MAX_LENGTH = 80;
export const CUSTOMER_ADDRESS_LINE_MAX_LENGTH = 500;
export const CUSTOMER_ADDRESS_PLAQUE_MAX_LENGTH = 20;
export const CUSTOMER_ADDRESS_UNIT_MAX_LENGTH = 20;
export const CUSTOMER_ADDRESS_POSTAL_CODE_LENGTH = 10;
export const CUSTOMER_ADDRESS_LOCATION_NAME_MAX_LENGTH = 100;
export const CUSTOMER_ADDRESS_FULL_ADDRESS_MAX_LENGTH = 800;

const CANONICAL_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const PERSIAN_TITLE_PATTERN =
  /^[0-9\u0621-\u063a\u0641-\u064a\u0660-\u0669\u0671-\u06d3\u06f0-\u06ff]+(?: [0-9\u0621-\u063a\u0641-\u064a\u0660-\u0669\u0671-\u06d3\u06f0-\u06ff]+)*$/u;
const NUMERIC_TEXT_PATTERN = /^[0-9]+$/u;
const POSTAL_CODE_PATTERN = /^[0-9]{10}$/u;
const ADDRESS_FIELDS = [
  'title',
  'provinceId',
  'cityId',
  'addressLine',
  'plaque',
  'postalCode',
  'unit',
] as const;
const REQUIRED_ADDRESS_FIELDS = ADDRESS_FIELDS.filter((field) => field !== 'unit');

export interface CreateCustomerAddressInput {
  readonly title: string;
  readonly provinceId: string;
  readonly cityId: string;
  readonly addressLine: string;
  readonly plaque: string;
  readonly postalCode: string;
  readonly unit?: string;
}

export type UpdateCustomerAddressInput = Partial<CreateCustomerAddressInput>;

export class CreateCustomerAddressRequestDto {
  @ApiProperty({
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_TITLE_MAX_LENGTH,
    pattern: PERSIAN_TITLE_PATTERN.source,
    example: 'خانه',
  })
  title!: string;

  @ApiProperty({ format: 'uuid' })
  provinceId!: string;

  @ApiProperty({ format: 'uuid' })
  cityId!: string;

  @ApiProperty({
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_LINE_MAX_LENGTH,
    example: 'خیابان ولیعصر، خیابان بهشتی',
  })
  addressLine!: string;

  @ApiProperty({
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_PLAQUE_MAX_LENGTH,
    pattern: NUMERIC_TEXT_PATTERN.source,
    example: '12',
  })
  plaque!: string;

  @ApiProperty({
    minLength: CUSTOMER_ADDRESS_POSTAL_CODE_LENGTH,
    maxLength: CUSTOMER_ADDRESS_POSTAL_CODE_LENGTH,
    pattern: POSTAL_CODE_PATTERN.source,
    example: '1234567890',
  })
  postalCode!: string;

  @ApiPropertyOptional({
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_UNIT_MAX_LENGTH,
    pattern: NUMERIC_TEXT_PATTERN.source,
    example: '3',
  })
  unit?: string;
}

export class UpdateCustomerAddressRequestDto {
  @ApiPropertyOptional({
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_TITLE_MAX_LENGTH,
    pattern: PERSIAN_TITLE_PATTERN.source,
  })
  title?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  provinceId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  cityId?: string;

  @ApiPropertyOptional({ minLength: 1, maxLength: CUSTOMER_ADDRESS_LINE_MAX_LENGTH })
  addressLine?: string;

  @ApiPropertyOptional({
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_PLAQUE_MAX_LENGTH,
    pattern: NUMERIC_TEXT_PATTERN.source,
  })
  plaque?: string;

  @ApiPropertyOptional({
    minLength: CUSTOMER_ADDRESS_POSTAL_CODE_LENGTH,
    maxLength: CUSTOMER_ADDRESS_POSTAL_CODE_LENGTH,
    pattern: POSTAL_CODE_PATTERN.source,
  })
  postalCode?: string;

  @ApiPropertyOptional({
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_UNIT_MAX_LENGTH,
    pattern: NUMERIC_TEXT_PATTERN.source,
  })
  unit?: string;
}

export class CustomerAddressResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ minLength: 1, maxLength: CUSTOMER_ADDRESS_TITLE_MAX_LENGTH })
  title!: string;

  @ApiProperty({ format: 'uuid' })
  provinceId!: string;

  @ApiProperty({ minLength: 1, maxLength: CUSTOMER_ADDRESS_LOCATION_NAME_MAX_LENGTH })
  provinceName!: string;

  @ApiProperty({ format: 'uuid' })
  cityId!: string;

  @ApiProperty({ minLength: 1, maxLength: CUSTOMER_ADDRESS_LOCATION_NAME_MAX_LENGTH })
  cityName!: string;

  @ApiProperty()
  isDefault!: boolean;

  @ApiProperty({ minLength: 1, maxLength: CUSTOMER_ADDRESS_FULL_ADDRESS_MAX_LENGTH })
  fullAddress!: string;

  @ApiProperty({ minLength: 1, maxLength: CUSTOMER_ADDRESS_LINE_MAX_LENGTH })
  addressLine!: string;

  @ApiProperty({ minLength: 1, maxLength: CUSTOMER_ADDRESS_PLAQUE_MAX_LENGTH })
  plaque!: string;

  @ApiProperty({
    minLength: CUSTOMER_ADDRESS_POSTAL_CODE_LENGTH,
    maxLength: CUSTOMER_ADDRESS_POSTAL_CODE_LENGTH,
    pattern: POSTAL_CODE_PATTERN.source,
  })
  postalCode!: string;

  @ApiProperty({
    type: String,
    minLength: 1,
    maxLength: CUSTOMER_ADDRESS_UNIT_MAX_LENGTH,
    nullable: true,
  })
  unit!: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: string;
}

// بدنه ایجاد را به کلیدهای قرارداد محدود و همه مقادیر متنی را پیش از ورود به دامنه یکدست می‌کند.
export function parseCreateCustomerAddressRequest(body: unknown): CreateCustomerAddressInput {
  const record = addressRecord(body);
  if (!REQUIRED_ADDRESS_FIELDS.every((field) => field in record)) fail();

  return {
    title: persianTitle(record.title),
    provinceId: uuid(record.provinceId, 'provinceId'),
    cityId: uuid(record.cityId, 'cityId'),
    addressLine: plainText(record.addressLine, CUSTOMER_ADDRESS_LINE_MAX_LENGTH, 'addressLine'),
    plaque: numericText(record.plaque, CUSTOMER_ADDRESS_PLAQUE_MAX_LENGTH, 'plaque'),
    postalCode: postalCode(record.postalCode),
    ...('unit' in record
      ? { unit: numericText(record.unit, CUSTOMER_ADDRESS_UNIT_MAX_LENGTH, 'unit') }
      : {}),
  };
}

// بدنه ویرایش را غیرخالی نگه می‌دارد و فقط فیلدهای واقعاً ارسال‌شده و معتبر را برمی‌گرداند.
export function parseUpdateCustomerAddressRequest(body: unknown): UpdateCustomerAddressInput {
  const record = addressRecord(body);
  if (Object.keys(record).length === 0) fail();

  return {
    ...('title' in record
      ? { title: persianTitle(record.title) }
      : {}),
    ...('provinceId' in record ? { provinceId: uuid(record.provinceId, 'provinceId') } : {}),
    ...('cityId' in record ? { cityId: uuid(record.cityId, 'cityId') } : {}),
    ...('addressLine' in record
      ? {
          addressLine: plainText(
            record.addressLine,
            CUSTOMER_ADDRESS_LINE_MAX_LENGTH,
            'addressLine',
          ),
        }
      : {}),
    ...('plaque' in record
      ? { plaque: numericText(record.plaque, CUSTOMER_ADDRESS_PLAQUE_MAX_LENGTH, 'plaque') }
      : {}),
    ...('postalCode' in record ? { postalCode: postalCode(record.postalCode) } : {}),
    ...('unit' in record
      ? { unit: numericText(record.unit, CUSTOMER_ADDRESS_UNIT_MAX_LENGTH, 'unit') }
      : {}),
  };
}

// کلیدهای ناشناخته، از جمله شناسه مشتری، را پیش از پردازش payload رد می‌کند.
function addressRecord(body: unknown): Record<string, unknown> {
  if (body === null || Array.isArray(body) || typeof body !== 'object') fail();
  const record = body as Record<string, unknown>;
  if (!Object.keys(record).every((key) => ADDRESS_FIELDS.some((field) => field === key))) fail();
  return record;
}

// متن قابل‌نمایش را با مرز امنیتی مشترک normalize و با طول ستون آینده هم‌راستا می‌کند.
function plainText(value: unknown, maximum: number, field: string): string {
  if (typeof value !== 'string') fail([field]);
  const result = validatePlainText(value);
  if (
    !result.valid ||
    Array.from(result.value).length < 1 ||
    Array.from(result.value).length > maximum
  ) {
    fail([field]);
  }
  return result.value;
}

function persianTitle(value: unknown): string {
  const normalized = plainText(value, CUSTOMER_ADDRESS_TITLE_MAX_LENGTH, 'title');
  if (!PERSIAN_TITLE_PATTERN.test(normalized)) fail(['title']);
  return normalized;
}

function numericText(value: unknown, maximum: number, field: string): string {
  const normalized = normalizeDigits(plainText(value, maximum, field));
  if (!NUMERIC_TEXT_PATTERN.test(normalized)) fail([field]);
  return normalized;
}

// شناسه‌های استان و شهر را فقط در قالب UUID استاندارد وارد قرارداد دامنه می‌کند.
function uuid(value: unknown, field: string): string {
  if (typeof value !== 'string' || !CANONICAL_UUID_PATTERN.test(value)) fail([field]);
  return value;
}

// ارقام فارسی و عربی کدپستی را به نمایش ASCII پایدار برای ذخیره‌سازی و مقایسه تبدیل می‌کند.
function postalCode(value: unknown): string {
  if (typeof value !== 'string') fail(['postalCode']);
  const normalized = normalizeDigits(value.normalize('NFKC').trim());
  if (!POSTAL_CODE_PATTERN.test(normalized)) fail(['postalCode']);
  return normalized;
}

function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/gu, (digit) => String(digit.codePointAt(0)! - 0x06f0))
    .replace(/[٠-٩]/gu, (digit) => String(digit.codePointAt(0)! - 0x0660));
}

function fail(details: readonly string[] = []): never {
  throw new CustomerAddressError('VALIDATION_FAILED', details);
}
