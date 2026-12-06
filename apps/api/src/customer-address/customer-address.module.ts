import { Module } from '@nestjs/common';

import { CustomerAuthenticationModule } from '../customer-authentication/customer-authentication.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { CustomerAddressController } from './customer-address.controller.js';
import { CustomerAddressRepository } from './customer-address.repository.js';
import { CustomerAddressService } from './customer-address.service.js';

@Module({
  imports: [CustomerAuthenticationModule, DatabaseModule],
  controllers: [CustomerAddressController],
  providers: [CustomerAddressRepository, CustomerAddressService],
})
export class CustomerAddressModule {}
