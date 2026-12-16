import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiExtension,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { ApiSuccess } from '../http/api-response.js';
import { CustomerManagementAccessGuard } from './customer-management-access.guard.js';
import {
  CUSTOMER_LIST_PAGE_SIZE,
  CustomerListResponseDto,
  parseCustomerListQuery,
} from './customer-management.dto.js';
import {
  CustomerManagementError,
  toCustomerManagementHttpException,
} from './customer-management.errors.js';
import { CustomerManagementService } from './customer-management.service.js';

@ApiTags('panel / customers')
@ApiCookieAuth('adminAccess')
@UseGuards(CustomerManagementAccessGuard)
@Controller('admin/customers')
export class CustomerManagementController {
  constructor(private readonly customers: CustomerManagementService) {}

  // خطاهای قراردادی را جدا از خطاهای ناشناخته به پاسخ امن HTTP تبدیل می‌کند.
  @Get()
  @ApiExtension('x-api-response-kind', 'page')
  @ApiSuccess({
    code: 'CUSTOMERS_FETCHED',
    message: 'مشتریان با موفقیت دریافت شدند.',
    kind: 'page',
    countProperty: 'totalItems',
  })
  @ApiOperation({
    summary: 'Return a deterministic page of registered customers',
    description:
      'Requires customer.read. Filters are combined with AND; name filters are case-insensitive contains matches and mobile is an exact canonical match.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, example: 1 })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    type: Number,
    enum: [CUSTOMER_LIST_PAGE_SIZE],
    example: CUSTOMER_LIST_PAGE_SIZE,
  })
  @ApiQuery({ name: 'firstName', required: false, type: String, minLength: 1, maxLength: 50 })
  @ApiQuery({ name: 'lastName', required: false, type: String, minLength: 1, maxLength: 50 })
  @ApiQuery({
    name: 'mobile',
    required: false,
    type: String,
    description: 'Iranian mobile normalized to +989xxxxxxxxx and matched exactly.',
    example: '+989121234567',
  })
  @ApiResponse({ status: 200, type: CustomerListResponseDto })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'Invalid or unknown query.' })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Authentication required.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'customer.read is required.' })
  async list(@Query() query: unknown): Promise<CustomerListResponseDto> {
    try {
      return await this.customers.list(parseCustomerListQuery(query));
    } catch (error) {
      if (error instanceof CustomerManagementError) {
        throw toCustomerManagementHttpException(error);
      }
      throw safeInternalHttpException();
    }
  }
}
