import { Module } from '@nestjs/common';

import { CustomerAuthenticationModule } from '../customer-authentication/customer-authentication.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { OrderModule } from '../order/order.module.js';
import { ReviewController } from './review.controller.js';
import { ReviewRepository } from './review.repository.js';
import { ReviewService } from './review.service.js';

@Module({
  imports: [CustomerAuthenticationModule, DatabaseModule, OrderModule],
  controllers: [ReviewController],
  providers: [ReviewRepository, ReviewService],
})
export class ReviewModule {}
