import { Module } from '@nestjs/common';

import { AuthenticationModule } from '../authentication/authentication.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { AdminAccessController } from './admin-access.controller.js';
import { AdminAccessGuard } from './admin-access.guard.js';
import { AdminAccessRepository } from './admin-access.repository.js';
import { AdminAccessService } from './admin-access.service.js';

@Module({
  imports: [AuthenticationModule, DatabaseModule],
  controllers: [AdminAccessController],
  providers: [AdminAccessGuard, AdminAccessRepository, AdminAccessService],
})
export class AdminAccessModule {}
