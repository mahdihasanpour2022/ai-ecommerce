import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBody, ApiCookieAuth, ApiExtension, ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { safeInternalHttpException } from '../authentication/authentication-http.js';
import { ApiErrorDto } from '../authentication/login.dto.js';
import { CustomerAccessGuard } from '../customer-authentication/customer-access.guard.js';
import { CurrentCustomerContext } from '../customer-authentication/customer-authentication-context.js';
import type { CurrentCustomerAuthentication } from '../customer-authentication/customer-session.service.js';
import { ApiSuccess } from '../http/api-response.js';
import {
  CreateCustomerAddressRequestDto,
  CustomerAddressResponseDto,
  parseCreateCustomerAddressRequest,
  parseUpdateCustomerAddressRequest,
  UpdateCustomerAddressRequestDto,
} from './customer-address.dto.js';
import { CustomerAddressError, toCustomerAddressHttpException } from './customer-address.errors.js';
import { CustomerAddressService } from './customer-address.service.js';

@ApiTags('site / customer addresses')
@ApiCookieAuth('customerAccess')
@UseGuards(CustomerAccessGuard)
@Controller('customer-addresses')
export class CustomerAddressController {
  constructor(private readonly addresses: CustomerAddressService) {}

  @Get()
  @ApiExtension('x-api-response-kind', 'collection')
  @ApiSuccess({ code: 'CUSTOMER_ADDRESSES_FETCHED', message: 'آدرس‌ها با موفقیت دریافت شدند.', kind: 'collection' })
  @ApiOperation({ summary: 'List addresses belonging to the authenticated customer' })
  @ApiResponse({ status: 200, type: CustomerAddressResponseDto, isArray: true })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  list(@CurrentCustomerContext() auth: CurrentCustomerAuthentication): Promise<CustomerAddressResponseDto[]> {
    return this.handle(() => this.addresses.list(auth.customer.id));
  }

  @Post()
  @ApiExtension('x-api-response-kind', 'single')
  @ApiSuccess({ code: 'CUSTOMER_ADDRESS_CREATED', message: 'آدرس با موفقیت ثبت شد.', kind: 'single' })
  @ApiOperation({ summary: 'Create an address for the authenticated customer' })
  @ApiBody({ type: CreateCustomerAddressRequestDto })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiResponse({ status: 201, type: CustomerAddressResponseDto })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED or LOCATION_MISMATCH.' })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 403, type: ApiErrorDto })
  @ApiResponse({ status: 409, type: ApiErrorDto, description: 'سقف سه آدرس برای این مشتری پر شده است.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  create(@CurrentCustomerContext() auth: CurrentCustomerAuthentication, @Body() body: unknown): Promise<CustomerAddressResponseDto> {
    return this.handle(() => this.addresses.create(auth.customer.id, parseCreateCustomerAddressRequest(body)));
  }

  @Patch(':addressId/default')
  @ApiExtension('x-api-response-kind', 'single')
  @ApiSuccess({ code: 'CUSTOMER_ADDRESS_DEFAULT_UPDATED', message: 'آدرس پیش‌فرض با موفقیت تغییر کرد.', kind: 'single' })
  @ApiOperation({ summary: 'Set an owned address as the authenticated customer default' })
  @ApiParam({ name: 'addressId', format: 'uuid' })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiResponse({ status: 200, type: CustomerAddressResponseDto })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'BAD_REQUEST: invalid address UUID.' })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 403, type: ApiErrorDto })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'ADDRESS_NOT_FOUND.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  // انتخاب پیش‌فرض را فقط از مسیر احراز‌شده و محافظت‌شده با CSRF به دامنه می‌سپارد.
  setDefault(@CurrentCustomerContext() auth: CurrentCustomerAuthentication, @Param('addressId', new ParseUUIDPipe({ version: '4' })) addressId: string): Promise<CustomerAddressResponseDto> {
    return this.handle(() => this.addresses.setDefault(auth.customer.id, addressId));
  }

  @Patch(':addressId')
  @ApiExtension('x-api-response-kind', 'single')
  @ApiSuccess({ code: 'CUSTOMER_ADDRESS_UPDATED', message: 'آدرس با موفقیت ویرایش شد.', kind: 'single' })
  @ApiOperation({ summary: 'Update an address belonging to the authenticated customer' })
  @ApiParam({ name: 'addressId', format: 'uuid' })
  @ApiBody({ type: UpdateCustomerAddressRequestDto })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiResponse({ status: 200, type: CustomerAddressResponseDto })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'BAD_REQUEST for an invalid UUID, VALIDATION_FAILED, or LOCATION_MISMATCH.' })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 403, type: ApiErrorDto })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'ADDRESS_NOT_FOUND.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  update(@CurrentCustomerContext() auth: CurrentCustomerAuthentication, @Param('addressId', new ParseUUIDPipe({ version: '4' })) addressId: string, @Body() body: unknown): Promise<CustomerAddressResponseDto> {
    return this.handle(() => this.addresses.update(auth.customer.id, addressId, parseUpdateCustomerAddressRequest(body)));
  }

  @Delete(':addressId')
  @HttpCode(200)
  @ApiSuccess({ code: 'CUSTOMER_ADDRESS_DELETED', message: 'آدرس با موفقیت حذف شد.', kind: 'none' })
  @ApiOperation({ summary: 'Delete an address belonging to the authenticated customer' })
  @ApiParam({ name: 'addressId', format: 'uuid' })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'BAD_REQUEST: invalid address UUID.' })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 403, type: ApiErrorDto })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'ADDRESS_NOT_FOUND.' })
  @ApiResponse({ status: 409, type: ApiErrorDto, description: 'DEFAULT_ADDRESS_CANNOT_BE_DELETED.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  remove(@CurrentCustomerContext() auth: CurrentCustomerAuthentication, @Param('addressId', new ParseUUIDPipe({ version: '4' })) addressId: string): Promise<void> {
    return this.handle(() => this.addresses.remove(auth.customer.id, addressId));
  }

  // خطای دامنه را به envelope ایمن نگه می‌دارد و جزئیات داخلی را افشا نمی‌کند.
  private async handle<T>(work: () => Promise<T>): Promise<T> {
    try { return await work(); }
    catch (error) {
      if (error instanceof CustomerAddressError) throw toCustomerAddressHttpException(error);
      throw safeInternalHttpException();
    }
  }
}
