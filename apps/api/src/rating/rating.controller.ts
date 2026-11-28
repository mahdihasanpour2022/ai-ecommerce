import { Body, Controller, Get, HttpCode, Param, Put, UseGuards } from '@nestjs/common';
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
  RatingEligibilityDto,
  RatingMutationDto,
  SubmitRatingRequestDto,
  parseRatingProductId,
  parseSubmitRatingRequest,
} from './rating.dto.js';
import { RatingError, toRatingHttpException } from './rating.errors.js';
import { RatingService } from './rating.service.js';

@ApiTags('site / rating')
@ApiCookieAuth('customerAccess')
@UseGuards(CustomerAccessGuard)
@Controller('rating')
export class RatingController {
  constructor(private readonly rating: RatingService) {}

  @Get(':productId/eligibility')
  @ApiSuccess({
    code: 'PRODUCT_RATING_ELIGIBILITY_FETCHED',
    message: 'وضعیت امتیازدهی شما با موفقیت دریافت شد.',
    kind: 'single',
  })
  @ApiOperation({
    summary: 'Return rating and review eligibility for the authenticated Customer',
    description:
      'Computes canRate and canReview from one authoritative retained-purchase decision and returns only the current Customer rating and review. This private response must not be cached as public Product data.',
  })
  @ApiParam({
    name: 'productId',
    format: 'uuid',
    example: '11111111-1111-4111-8111-111111111111',
  })
  @ApiResponse({
    status: 200,
    type: RatingEligibilityDto,
    description: 'PRODUCT_RATING_ELIGIBILITY_FETCHED.',
    headers: {
      'Cache-Control': {
        description: 'Customer-specific responses are never stored.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    type: ApiErrorDto,
    description: 'VALIDATION_FAILED: invalid Product UUID.',
  })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description:
      'AUTHENTICATION_REQUIRED, INVALID_ACCESS_TOKEN, ACCESS_TOKEN_EXPIRED, or CUSTOMER_ACCOUNT_DISABLED.',
  })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' })
  @ApiResponse({
    status: 500,
    type: ApiErrorDto,
    description: 'INTERNAL_SERVER_ERROR: safe internal failure.',
  })
  // هویت را فقط از نشست محافظت‌شده می‌گیرد و صلاحیت شخصی را از cache عمومی محصول جدا نگه می‌دارد.
  eligibility(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Param('productId') productId: string,
  ): Promise<RatingEligibilityDto> {
    return this.handle(() =>
      this.rating.eligibility(authentication.customer.id, parseRatingProductId(productId)),
    );
  }

  @Put(':productId')
  @HttpCode(200)
  @ApiSuccess({
    code: 'PRODUCT_RATING_SAVED',
    message: 'امتیاز شما با موفقیت ثبت شد.',
    kind: 'single',
  })
  @ApiOperation({
    summary: 'Create or update the current verified purchaser rating for a Product',
    description:
      'Rechecks retained purchase eligibility at write time and atomically upserts the one Customer/Product rating.',
  })
  @ApiParam({
    name: 'productId',
    format: 'uuid',
    example: '11111111-1111-4111-8111-111111111111',
  })
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current Customer session CSRF credential read from the readable CSRF cookie.',
    schema: { type: 'string' },
  })
  @ApiBody({ type: SubmitRatingRequestDto })
  @ApiResponse({
    status: 200,
    type: RatingMutationDto,
    description: 'PRODUCT_RATING_SAVED.',
    headers: {
      'Cache-Control': {
        description: 'Customer-specific responses are never stored.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    type: ApiErrorDto,
    description: 'VALIDATION_FAILED: invalid Product UUID or non-integer score outside 1 through 5.',
  })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description:
      'AUTHENTICATION_REQUIRED, INVALID_ACCESS_TOKEN, ACCESS_TOKEN_EXPIRED, or CUSTOMER_ACCOUNT_DISABLED.',
  })
  @ApiResponse({
    status: 403,
    type: ApiErrorDto,
    description: 'CSRF_VALIDATION_FAILED or PRODUCT_NOT_PURCHASED.',
  })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'PRODUCT_NOT_FOUND.' })
  @ApiResponse({
    status: 500,
    type: ApiErrorDto,
    description: 'INTERNAL_SERVER_ERROR: safe internal failure.',
  })
  // هویت را فقط از context محافظ دریافت و ورودی محدودشده را به سرویس نوشتن تحویل می‌دهد.
  submit(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Param('productId') productId: string,
    @Body() body: unknown,
  ): Promise<RatingMutationDto> {
    return this.handle(() =>
      this.rating.submit(
        authentication.customer.id,
        parseRatingProductId(productId),
        parseSubmitRatingRequest(body),
      ),
    );
  }

  // خطاهای شناخته‌شده را پایدار نگه می‌دارد و خطاهای ناشناخته را به پاسخ امن تبدیل می‌کند.
  private async handle<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof RatingError) throw toRatingHttpException(error);
      throw safeInternalHttpException();
    }
  }
}
