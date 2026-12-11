import { Module } from '@nestjs/common';
import type { ApiEnvironment } from '../config/environment.js';
import { API_ENVIRONMENT } from '../config/tokens.js';
import { GhasedakOtpSender } from './ghasedak-otp.sender.js';
import { OTP_SENDER } from './otp-sender.js';

// آداپتور مشترک فقط ارسال را ارائه می‌کند و state دو flow را به هم پیوند نمی‌دهد.
const provider = { provide: OTP_SENDER, inject: [API_ENVIRONMENT], useFactory: (environment: ApiEnvironment) => new GhasedakOtpSender(environment.otpProvider) };

@Module({ providers: [provider], exports: [OTP_SENDER] })
export class OtpDeliveryModule {}
