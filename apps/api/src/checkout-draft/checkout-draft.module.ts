import { Module } from '@nestjs/common';

import { CustomerAuthenticationModule } from '../customer-authentication/customer-authentication.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { CheckoutDraftController } from './checkout-draft.controller.js';
import { CheckoutDraftRepository } from './checkout-draft.repository.js';
import { CheckoutDraftService } from './checkout-draft.service.js';

@Module({
  imports: [CustomerAuthenticationModule, DatabaseModule],
  controllers: [CheckoutDraftController],
  providers: [CheckoutDraftRepository, CheckoutDraftService],
  exports: [CheckoutDraftService],
})
export class CheckoutDraftModule {}
