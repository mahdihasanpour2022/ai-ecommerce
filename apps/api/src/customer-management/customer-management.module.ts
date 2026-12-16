import { Module } from '@nestjs/common';

import { AuthenticationModule } from '../authentication/authentication.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { CustomerManagementAccessGuard } from './customer-management-access.guard.js';
import { CustomerManagementController } from './customer-management.controller.js';
import { CustomerManagementRepository } from './customer-management.repository.js';
import { CustomerManagementService } from './customer-management.service.js';

@Module({
  imports: [AuthenticationModule, DatabaseModule],
  controllers: [CustomerManagementController],
  providers: [
    CustomerManagementAccessGuard,
    CustomerManagementRepository,
    CustomerManagementService,
  ],
})
export class CustomerManagementModule {}
