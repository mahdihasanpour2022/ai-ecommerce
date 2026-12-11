import { ApiProperty } from '@nestjs/swagger';
import { normalizeIranianMobile } from '../otp/iranian-mobile.js';
import { ADMIN_MOBILE_INVALID_MESSAGE } from './admin-otp.constants.js';
import { AuthenticationError } from './authentication.errors.js';

export class AdminOtpRequestDto {
  @ApiProperty({ example: '09217101700' }) mobile!: string;
}
export class AdminOtpRequestResponseDto {
  @ApiProperty({ enum: ['OTP_PENDING'] }) stage!: 'OTP_PENDING';
  @ApiProperty({ example: '09*****1700' }) maskedMobile!: string;
  @ApiProperty({ format: 'date-time' }) expiresAt!: string;
  @ApiProperty({ format: 'date-time' }) resendAvailableAt!: string;
}
export class AdminOtpVerifyDto {
  @ApiProperty({ pattern: '^[0-9]{6}$', minLength: 6, maxLength: 6 }) code!: string;
}
export class AdminMobileRequiredFlowDto {
  @ApiProperty({ enum: ['MOBILE_REQUIRED'] }) stage!: 'MOBILE_REQUIRED';
}
export class AdminOtpPendingFlowDto extends AdminOtpRequestResponseDto {}
export type AdminOtpFlowResponse = AdminMobileRequiredFlowDto | AdminOtpPendingFlowDto;

// بدنه درخواست را دقیق و شماره را با normalizer مشترک معتبر می‌کند.
export function parseAdminOtpRequest(body: unknown): string {
  if (body === null || Array.isArray(body) || typeof body !== 'object') throw invalidMobile();
  const record = body as Record<string, unknown>;
  if (Object.keys(record).length !== 1 || typeof record.mobile !== 'string') throw invalidMobile();
  const mobile = normalizeIranianMobile(record.mobile);
  if (mobile === null) throw invalidMobile();
  return mobile;
}

// ورودی نامعتبر را نیز به مقدار ثابت تبدیل می‌کند تا مسیر مقایسه زودتر خاتمه نیابد.
export function parseAdminOtpCode(body: unknown): { code: string; validFormat: boolean } {
  if (body === null || Array.isArray(body) || typeof body !== 'object') return { code: '000000', validFormat: false };
  const record = body as Record<string, unknown>;
  if (Object.keys(record).length !== 1 || typeof record.code !== 'string') return { code: '000000', validFormat: false };
  const code = record.code.replace(/[۰-۹]/gu, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/gu, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
  return /^\d{6}$/u.test(code) ? { code, validFormat: true } : { code: '000000', validFormat: false };
}

export function maskAdminMobile(mobile: string): string {
  const local = `0${mobile.slice(3)}`;
  return `${local.slice(0, 2)}*****${local.slice(-4)}`;
}

function invalidMobile(): AuthenticationError {
  return new AuthenticationError(422, 'MOBILE_INVALID', ADMIN_MOBILE_INVALID_MESSAGE);
}
