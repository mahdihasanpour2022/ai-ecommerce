import { ApiProperty } from '@nestjs/swagger';

import { MOBILE_INVALID_MESSAGE } from './customer-authentication.constants.js';
import { CustomerAuthenticationError } from './customer-authentication.errors.js';
import { normalizeIranianMobile } from '../otp/iranian-mobile.js';

export class OtpRequestDto {
  @ApiProperty({
    description: 'Iranian mobile number in local or canonical international form.',
    example: '09217101700',
  })
  mobile!: string;
}

export class OtpRequestResponseDto {
  @ApiProperty({ enum: ['OTP_PENDING'], example: 'OTP_PENDING' })
  stage!: 'OTP_PENDING';

  @ApiProperty({ example: '09*****1700' })
  maskedMobile!: string;

  @ApiProperty({ format: 'date-time' })
  expiresAt!: string;

  @ApiProperty({ format: 'date-time' })
  resendAvailableAt!: string;
}

export interface OtpRequestInput {
  readonly mobile: string;
}

// بدنهٔ درخواست را محدود نگه می‌دارد و موبایل را با normalizer مشترک معتبر می‌کند.
export function parseOtpRequest(body: unknown): OtpRequestInput {
  if (body === null || Array.isArray(body) || typeof body !== 'object') {
    throw new CustomerAuthenticationError(422, 'MOBILE_INVALID', MOBILE_INVALID_MESSAGE);
  }
  const record = body as Record<string, unknown>;
  if (Object.keys(record).length !== 1 || typeof record.mobile !== 'string') {
    throw new CustomerAuthenticationError(422, 'MOBILE_INVALID', MOBILE_INVALID_MESSAGE);
  }
  const mobile = normalizeIranianMobile(record.mobile);
  if (mobile === null) {
    throw new CustomerAuthenticationError(422, 'MOBILE_INVALID', MOBILE_INVALID_MESSAGE);
  }
  return { mobile };
}

export function maskMobile(mobile: string): string {
  const local = `0${mobile.slice(3)}`;
  return `${local.slice(0, 2)}*****${local.slice(-4)}`;
}
