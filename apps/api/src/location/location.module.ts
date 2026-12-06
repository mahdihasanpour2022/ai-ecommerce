import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';
import { LocationController } from './location.controller.js';
import { LocationRepository } from './location.repository.js';
import { LocationService } from './location.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [LocationController],
  providers: [LocationRepository, LocationService],
})
export class LocationModule {}
