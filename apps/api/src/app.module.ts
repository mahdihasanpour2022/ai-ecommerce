import { DynamicModule, Module } from '@nestjs/common';

import { AdminAccessModule } from './admin-access/admin-access.module.js';
import { AuthenticationModule } from './authentication/authentication.module.js';
import { CartModule } from './cart/cart.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { CheckoutDraftModule } from './checkout-draft/checkout-draft.module.js';
import { ConfigurationModule } from './config/configuration.module.js';
import type { ApiEnvironment } from './config/environment.js';
import { CustomerAuthenticationModule } from './customer-authentication/customer-authentication.module.js';
import { CustomerAddressModule } from './customer-address/customer-address.module.js';
import { CustomerManagementModule } from './customer-management/customer-management.module.js';
import { DatabaseModule } from './database/database.module.js';
import { FavoriteModule } from './favorite/favorite.module.js';
import { LocationModule } from './location/location.module.js';
import { OrderModule } from './order/order.module.js';
import { RatingModule } from './rating/rating.module.js';
import { ReviewModule } from './review/review.module.js';

@Module({})
export class AppModule {
  static forRoot(environment: ApiEnvironment): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigurationModule.forRoot(environment),
        DatabaseModule,
        AuthenticationModule,
        AdminAccessModule,
        CustomerAuthenticationModule,
        CustomerAddressModule,
        CustomerManagementModule,
        CatalogModule,
        CartModule,
        CheckoutDraftModule,
        FavoriteModule,
        LocationModule,
        OrderModule,
        RatingModule,
        ReviewModule,
      ],
    };
  }
}
