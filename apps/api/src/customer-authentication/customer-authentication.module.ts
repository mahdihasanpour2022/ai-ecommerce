import { Module } from '@nestjs/common';
import { AuthenticationModule } from '../authentication/authentication.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { OtpDeliveryModule } from '../otp/otp-delivery.module.js';
import { CustomerAuthenticationController } from './customer-authentication.controller.js';
import { CustomerAccessGuard, OptionalCustomerAccessGuard } from './customer-access.guard.js';
import { CustomerRegistrationRepository } from './customer-registration.repository.js';
import { CustomerRegistrationService } from './customer-registration.service.js';
import { CustomerSessionCrypto } from './customer-session.crypto.js';
import { CustomerSessionRepository } from './customer-session.repository.js';
import { CustomerSessionSecurity } from './customer-session.security.js';
import { CustomerSessionService } from './customer-session.service.js';
import { OtpRequestCrypto } from './otp-request.crypto.js';
import { OtpRequestRepository } from './otp-request.repository.js';
import { OtpRequestSecurity } from './otp-request.security.js';
import { OtpRequestService } from './otp-request.service.js';
import { OtpVerificationRepository } from './otp-verification.repository.js';
import { OtpVerificationSecurity } from './otp-verification.security.js';
import { OtpVerificationService } from './otp-verification.service.js';

@Module({
  imports: [AuthenticationModule, DatabaseModule, OtpDeliveryModule],
  controllers: [CustomerAuthenticationController],
  providers: [
    CustomerAccessGuard, OptionalCustomerAccessGuard, CustomerRegistrationRepository,
    CustomerRegistrationService, CustomerSessionCrypto, CustomerSessionRepository,
    CustomerSessionSecurity, CustomerSessionService, OtpRequestCrypto, OtpRequestRepository,
    OtpRequestSecurity, OtpRequestService, OtpVerificationRepository,
    OtpVerificationSecurity, OtpVerificationService,
  ],
  exports: [CustomerAccessGuard, CustomerSessionSecurity, CustomerSessionService, OptionalCustomerAccessGuard],
})
export class CustomerAuthenticationModule {}
