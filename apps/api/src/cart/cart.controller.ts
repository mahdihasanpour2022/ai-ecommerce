import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CustomerAccessGuard } from '../customer-authentication/customer-access.guard.js';
import { CurrentCustomerContext } from '../customer-authentication/customer-authentication-context.js';
import type { CurrentCustomerAuthentication } from '../customer-authentication/customer-session.service.js';
import { ApiSuccess } from '../http/api-response.js';
import { CartIndicatorResultDto } from './cart.dto.js';
import { CartError, toCartHttpException } from './cart.errors.js';
import { CartService } from './cart.service.js';

@ApiTags('site / cart')
@ApiCookieAuth('customerAccess')
@UseGuards(CustomerAccessGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get('indicator')
  @ApiSuccess({
    code: 'CART_INDICATOR_FETCHED',
    message: 'نشانگر سبد خرید با موفقیت دریافت شد.',
    kind: 'single',
  })
  @ApiOperation({
    summary: 'Return only the persisted Cart total quantity for the authenticated Customer',
  })
  @ApiResponse({ status: 200, type: CartIndicatorResultDto })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description: 'Customer authentication failure.',
  })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // هویت مشتری را فقط از نشست تأییدشده می‌گیرد و هیچ شناسه‌ای از ورودی عمومی نمی‌پذیرد.
  indicator(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
  ): Promise<CartIndicatorResultDto> {
    return this.handle(() => this.cart.indicator(authentication.customer.id));
  }

  // خطاهای شناخته‌شده را پایدار نگه می‌دارد و جزئیات خطاهای داخلی را افشا نمی‌کند.
  private async handle<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof CartError) throw toCartHttpException(error);
      throw safeInternalHttpException();
    }
  }
}
