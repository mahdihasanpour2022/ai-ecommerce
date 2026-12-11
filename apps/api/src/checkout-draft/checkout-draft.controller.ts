import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiExtension,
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
  CheckoutDraftResultDto,
  CreateCheckoutDraftRequestDto,
  parseCheckoutDraftId,
  parseCreateCheckoutDraftRequest,
} from './checkout-draft.dto.js';
import {
  CheckoutDraftError,
  toCheckoutDraftHttpException,
} from './checkout-draft.errors.js';
import { CheckoutDraftService } from './checkout-draft.service.js';

@ApiTags('site / checkout drafts')
@ApiCookieAuth('customerAccess')
@UseGuards(CustomerAccessGuard)
@Controller('checkout/drafts')
export class CheckoutDraftController {
  constructor(private readonly drafts: CheckoutDraftService) {}

  @Post()
  @ApiExtension('x-api-response-kind', 'single')
  @ApiSuccess({
    code: 'CHECKOUT_DRAFT_CREATED',
    message: 'اطلاعات Checkout با موفقیت تأیید شد.',
    kind: 'single',
  })
  @ApiOperation({ summary: 'Validate the current Customer Checkout and create a temporary Draft' })
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current Customer session CSRF credential.',
  })
  @ApiBody({ type: CreateCheckoutDraftRequestDto })
  @ApiResponse({
    status: 201,
    type: CheckoutDraftResultDto,
    description: 'Safe validated totals, delivery selection and Draft expiry.',
  })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Customer authentication failure.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'CHECKOUT_ADDRESS_NOT_FOUND.' })
  @ApiResponse({
    status: 409,
    type: ApiErrorDto,
    description:
      'Cart version/availability, delivery date or delivery capacity conflict.',
  })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // هویت را فقط از نشست می‌گیرد و بدنهٔ محدودشده را برای اعتبارسنجی اتمیک تحویل می‌دهد.
  create(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Body() body: unknown,
  ): Promise<CheckoutDraftResultDto> {
    return this.handle(() =>
      this.drafts.create(
        authentication.customer.id,
        parseCreateCheckoutDraftRequest(body),
      ),
    );
  }

  @Get(':draftId')
  @ApiExtension('x-api-response-kind', 'single')
  @ApiSuccess({
    code: 'CHECKOUT_DRAFT_FETCHED',
    message: 'اطلاعات Checkout با موفقیت دریافت شد.',
    kind: 'single',
  })
  @ApiOperation({ summary: 'Return one active Checkout Draft owned by the current Customer' })
  @ApiParam({ name: 'draftId', format: 'uuid' })
  @ApiResponse({ status: 200, type: CheckoutDraftResultDto })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Customer authentication failure.' })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'CHECKOUT_DRAFT_NOT_FOUND.' })
  @ApiResponse({
    status: 409,
    type: ApiErrorDto,
    description: 'CHECKOUT_DRAFT_EXPIRED or CHECKOUT_DRAFT_UNAVAILABLE.',
  })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure.' })
  // مالکیت و انقضا را در Backend اعمال می‌کند و شناسهٔ ورودی را پیش از Query محدود می‌سازد.
  getActive(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Param('draftId') draftId: string,
  ): Promise<CheckoutDraftResultDto> {
    return this.handle(() =>
      this.drafts.getActive(authentication.customer.id, parseCheckoutDraftId(draftId)),
    );
  }

  // خطاهای شناخته‌شده را پایدار نگه می‌دارد و جزئیات خطاهای داخلی را افشا نمی‌کند.
  private async handle<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof CheckoutDraftError) throw toCheckoutDraftHttpException(error);
      throw safeInternalHttpException();
    }
  }
}
