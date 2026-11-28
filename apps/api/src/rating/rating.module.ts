import { Module } from '@nestjs/common';

import { CustomerAuthenticationModule } from '../customer-authentication/customer-authentication.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { OrderModule } from '../order/order.module.js';
import { RatingController } from './rating.controller.js';
import { RatingRepository } from './rating.repository.js';
import { RatingService } from './rating.service.js';

@Module({
  imports: [CustomerAuthenticationModule, DatabaseModule, OrderModule],
  controllers: [RatingController],
  providers: [RatingRepository, RatingService],
})
export class RatingModule {}
