import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiHeader,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CustomerAccessGuard } from '../customer-authentication/customer-access.guard.js';
import { CurrentCustomerContext } from '../customer-authentication/customer-authentication-context.js';
import type { CurrentCustomerAuthentication } from '../customer-authentication/customer-session.service.js';
import { ApiSuccess } from '../http/api-response.js';
import {
  AddCartItemRequestDto,
  CartIndicatorResultDto,
  CartResultDto,
  parseAddCartItemRequest,
  parseCartItemId,
  parseUpdateCartItemRequest,
  UpdateCartItemRequestDto,
} from './cart.dto.js';
import { CartError, toCartHttpException } from './cart.errors.js';
import { CartService } from './cart.service.js';

@ApiTags('site / cart')
@ApiCookieAuth('customerAccess')
@UseGuards(CustomerAccessGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  @ApiSuccess({
    code: 'CART_FETCHED',
    message: 'سبد خرید با موفقیت دریافت شد.',
    kind: 'single',
  })
  @ApiOperation({ summary: 'Return the current authenticated Customer Cart' })
  @ApiResponse({
    status: 200,
    type: CartResultDto,
    description: 'Standard envelope with a flat CartResultDto in singleResult.',
  })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description: 'Customer authentication failure.',
  })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // سبد را فقط برای هویت نشست فعلی و از مسیر projection مشترک خواندن و mutation برمی‌گرداند.
  getCart(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
  ): Promise<CartResultDto> {
    return this.handle(() => this.cart.project(authentication.customer.id));
  }

  @Get('indicator')
  @ApiSuccess({
    code: 'CART_INDICATOR_FETCHED',
    message: 'نشانگر سبد خرید با موفقیت دریافت شد.',
    kind: 'single',
  })
  @ApiOperation({
    summary: 'Return only the persisted Cart total quantity for the authenticated Customer',
  })
  @ApiResponse({
    status: 200,
    type: CartIndicatorResultDto,
    description: 'Standard envelope with CartIndicatorResultDto in singleResult.',
  })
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

  @Post('items')
  @HttpCode(200)
  @ApiSuccess({
    code: 'CART_ITEM_ADDED',
    message: 'آیتم با موفقیت به سبد خرید اضافه شد.',
    kind: 'single',
  })
  @ApiOperation({ summary: 'Create or increment one Variant line in the current Customer Cart' })
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current Customer session CSRF credential.',
  })
  @ApiBody({ type: AddCartItemRequestDto })
  @ApiResponse({
    status: 200,
    type: CartResultDto,
    description: 'Standard envelope with a flat CartResultDto in singleResult.',
  })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'Invalid request or quantity.' })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Customer authentication failure.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' })
  @ApiResponse({ status: 409, type: ApiErrorDto, description: 'Variant or inventory conflict.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // هویت را فقط از نشست می‌گیرد و بدنهٔ محدودشده را به افزودن اتمیک تحویل می‌دهد.
  addItem(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Body() body: unknown,
  ): Promise<CartResultDto> {
    return this.handle(() =>
      this.cart.addItem(authentication.customer.id, parseAddCartItemRequest(body)),
    );
  }

  @Patch('items/:itemId')
  @ApiSuccess({
    code: 'CART_ITEM_QUANTITY_UPDATED',
    message: 'تعداد آیتم سبد خرید با موفقیت به‌روزرسانی شد.',
    kind: 'single',
  })
  @ApiOperation({ summary: 'Replace one current Customer Cart line quantity' })
  @ApiParam({
    name: 'itemId',
    format: 'uuid',
    example: '11111111-1111-4111-8111-111111111111',
    description: 'Cart line identifier owned by the authenticated Customer.',
  })
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current Customer session CSRF credential.',
  })
  @ApiBody({ type: UpdateCartItemRequestDto })
  @ApiResponse({
    status: 200,
    type: CartResultDto,
    description: 'Standard envelope with a flat CartResultDto in singleResult.',
  })
  @ApiResponse({
    status: 400,
    type: ApiErrorDto,
    description: 'Invalid item identifier or quantity.',
  })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description: 'Customer authentication failure.',
  })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'Cart item not found.' })
  @ApiResponse({ status: 409, type: ApiErrorDto, description: 'Variant or inventory conflict.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // شناسه و بدنه را پیش از دسترسی به داده محدود می‌کند و هویت مشتری را فقط از نشست تأییدشده می‌گیرد.
  updateItem(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Param('itemId') itemId: string,
    @Body() body: unknown,
  ): Promise<CartResultDto> {
    return this.handle(() =>
      this.cart.updateItem(
        authentication.customer.id,
        parseCartItemId(itemId),
        parseUpdateCartItemRequest(body),
      ),
    );
  }

  @Delete('items')
  @HttpCode(200)
  @ApiSuccess({
    code: 'CART_CLEARED',
    message: 'سبد خرید با موفقیت خالی شد.',
    kind: 'single',
  })
  @ApiOperation({ summary: 'Remove all lines from the current Customer Cart' })
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current Customer session CSRF credential.',
  })
  @ApiResponse({
    status: 200,
    type: CartResultDto,
    description: 'Standard envelope with a flat CartResultDto in singleResult.',
  })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description: 'Customer authentication failure.',
  })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // هویت مشتری را فقط از نشست تأییدشده می‌گیرد و پاک‌سازی را بدون پذیرش بدنه اجرا می‌کند.
  clear(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
  ): Promise<CartResultDto> {
    return this.handle(() => this.cart.clear(authentication.customer.id));
  }

  @Delete('items/:itemId')
  @ApiSuccess({
    code: 'CART_ITEM_REMOVED',
    message: 'آیتم با موفقیت از سبد خرید حذف شد.',
    kind: 'single',
  })
  @ApiOperation({ summary: 'Remove one line from the current Customer Cart' })
  @ApiParam({
    name: 'itemId',
    format: 'uuid',
    example: '11111111-1111-4111-8111-111111111111',
    description: 'Cart line identifier owned by the authenticated Customer.',
  })
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current Customer session CSRF credential.',
  })
  @ApiResponse({
    status: 200,
    type: CartResultDto,
    description: 'Standard envelope with a flat CartResultDto in singleResult.',
  })
  @ApiResponse({
    status: 400,
    type: ApiErrorDto,
    description: 'Invalid item identifier.',
  })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description: 'Customer authentication failure.',
  })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'Cart item not found.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // شناسه را پیش از حذف اعتبارسنجی می‌کند و مالکیت ردیف را فقط از نشست مشتری تعیین می‌کند.
  removeItem(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Param('itemId') itemId: string,
  ): Promise<CartResultDto> {
    return this.handle(() =>
      this.cart.removeItem(authentication.customer.id, parseCartItemId(itemId)),
    );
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
