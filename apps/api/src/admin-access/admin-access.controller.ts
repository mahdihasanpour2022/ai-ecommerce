import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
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
import { ApiSuccess } from '../http/api-response.js';
import {
  AdminAccessResponseDto,
  CreateAdminAccessRequestDto,
  parseAdminAccessId,
  parseCreateAdminAccessRequest,
} from './admin-access.dto.js';
import { AdminAccessError, toAdminAccessHttpException } from './admin-access.errors.js';
import { AdminAccessGuard } from './admin-access.guard.js';
import { AdminAccessService } from './admin-access.service.js';

@ApiTags('panel / admin access')
@ApiCookieAuth('adminAccess')
@UseGuards(AdminAccessGuard)
@Controller('admin-access')
export class AdminAccessController {
  constructor(private readonly adminAccess: AdminAccessService) {}

  @Get()
  @ApiSuccess({
    code: 'ADMIN_ACCESS_LISTED',
    message: 'فهرست دسترسی‌های ادمین دریافت شد.',
    kind: 'collection',
  })
  @ApiOperation({ summary: 'List active Admin access identities, newest first' })
  @ApiResponse({ status: 200, type: AdminAccessResponseDto, isArray: true })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'INSUFFICIENT_PERMISSION.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  list(): Promise<AdminAccessResponseDto[]> {
    return this.adminAccess.list();
  }

  @Post()
  @ApiSuccess({
    code: 'ADMIN_ACCESS_CREATED',
    message: 'دسترسی ادمین با موفقیت ایجاد شد.',
    kind: 'single',
  })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiOperation({ summary: 'Create or re-enable an ADMIN access identity' })
  @ApiBody({ type: CreateAdminAccessRequestDto })
  @ApiResponse({ status: 201, type: AdminAccessResponseDto })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'INSUFFICIENT_PERMISSION.' })
  @ApiResponse({ status: 409, type: ApiErrorDto, description: 'ADMIN_ACCESS_ALREADY_EXISTS.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  async create(@Body() body: unknown): Promise<AdminAccessResponseDto> {
    try {
      return await this.adminAccess.create(parseCreateAdminAccessRequest(body));
    } catch (error) {
      if (error instanceof AdminAccessError) throw toAdminAccessHttpException(error);
      throw safeInternalHttpException();
    }
  }

  @Delete(':id')
  @ApiSuccess({
    code: 'ADMIN_ACCESS_REVOKED',
    message: 'دسترسی ادمین با موفقیت لغو شد.',
    kind: 'none',
  })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiOperation({ summary: 'Revoke an ADMIN identity and its active authentication state' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Access revoked.' })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' })
  @ApiResponse({ status: 401, type: ApiErrorDto })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'INSUFFICIENT_PERMISSION.' })
  @ApiResponse({ status: 404, type: ApiErrorDto, description: 'ADMIN_ACCESS_NOT_FOUND.' })
  @ApiResponse({ status: 409, type: ApiErrorDto, description: 'SUPER_ADMIN_OPERATION_RESTRICTED.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  async revoke(@Param('id') id: string): Promise<void> {
    try {
      await this.adminAccess.revoke(parseAdminAccessId(id));
    } catch (error) {
      if (error instanceof AdminAccessError) throw toAdminAccessHttpException(error);
      throw safeInternalHttpException();
    }
  }
}
