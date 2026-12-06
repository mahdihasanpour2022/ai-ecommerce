import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

import { ApiErrorDto } from '../authentication/login.dto.js';
import { ApiSuccess } from '../http/api-response.js';
import { LocationOptionDto } from './location.dto.js';
import { LocationService } from './location.service.js';

class CitiesQueryDto {
  @IsUUID('4')
  provinceId!: string;
}

@ApiTags('site / locations')
@Controller('locations')
export class LocationController {
  constructor(private readonly locations: LocationService) {}

  @Get('provinces')
  @ApiSuccess({ code: 'PROVINCES_FETCHED', message: 'استان‌ها با موفقیت دریافت شدند.', kind: 'list' })
  @ApiOperation({ summary: 'List provinces for customer address forms' })
  @ApiResponse({ status: 200, type: LocationOptionDto, isArray: true })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  listProvinces(): ReturnType<LocationService['listProvinces']> {
    return this.locations.listProvinces();
  }

  @Get('cities')
  @ApiSuccess({ code: 'CITIES_FETCHED', message: 'شهرها با موفقیت دریافت شدند.', kind: 'list' })
  @ApiOperation({ summary: 'List cities belonging to a province for customer address forms' })
  @ApiQuery({ name: 'provinceId', required: true, format: 'uuid' })
  @ApiResponse({ status: 200, type: LocationOptionDto, isArray: true })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'VALIDATION_FAILED.' })
  @ApiResponse({ status: 500, type: ApiErrorDto })
  listCities(@Query() query: CitiesQueryDto): ReturnType<LocationService['listCities']> {
    return this.locations.listCities(query.provinceId);
  }
}
