import { Body, Controller, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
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
  parseReviewProductId,
  parseSubmitReviewRequest,
  ReviewMutationDto,
  SubmitReviewRequestDto,
} from './review.dto.js';
import { ReviewError, toReviewHttpException } from './review.errors.js';
import { ReviewService } from './review.service.js';

@ApiTags('site / review')
@ApiCookieAuth('customerAccess')
@UseGuards(CustomerAccessGuard)
@Controller('review')
export class ReviewController {
  constructor(private readonly review: ReviewService) {}

  @Post(':productId')
  @HttpCode(201)
  @ApiSuccess({
    code: 'PRODUCT_REVIEW_SUBMITTED',
    message: 'دیدگاه شما با موفقیت ثبت شد.',
    kind: 'single',
  })
  @ApiOperation({
    summary: 'Create the current verified purchaser review for a Product',
    description:
      'Rechecks retained purchase eligibility at write time and creates one immediately published Customer/Product review.',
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
  @ApiBody({ type: SubmitReviewRequestDto })
  @ApiResponse({
    status: 201,
    type: ReviewMutationDto,
    description: 'PRODUCT_REVIEW_SUBMITTED.',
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
    description: 'VALIDATION_FAILED: invalid Product UUID or review text.',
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
  @ApiResponse({ status: 409, type: ApiErrorDto, description: 'REVIEW_ALREADY_EXISTS.' })
  @ApiResponse({
    status: 500,
    type: ApiErrorDto,
    description: 'INTERNAL_SERVER_ERROR: safe internal failure.',
  })
  // هویت مشتری را فقط از نشست محافظت‌شده می‌گیرد و ورودی محدودشده را به سرویس نوشتن تحویل می‌دهد.
  submit(
    @CurrentCustomerContext() authentication: CurrentCustomerAuthentication,
    @Param('productId') productId: string,
    @Body() body: unknown,
  ): Promise<ReviewMutationDto> {
    return this.handle(() =>
      this.review.submit(
        authentication.customer.id,
        parseReviewProductId(productId),
        parseSubmitReviewRequest(body),
      ),
    );
  }

  // خطاهای شناخته‌شده را پایدار نگه می‌دارد و جزئیات خطاهای ناشناخته را افشا نمی‌کند.
  private async handle<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof ReviewError) throw toReviewHttpException(error);
      throw safeInternalHttpException();
    }
  }
}
