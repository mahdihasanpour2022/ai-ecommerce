import { Injectable } from '@nestjs/common';

import type {
  CreateCustomerAddressInput,
  CustomerAddressResponseDto,
  UpdateCustomerAddressInput,
} from './customer-address.dto.js';
import { CustomerAddressError } from './customer-address.errors.js';
import { CustomerAddressRepository } from './customer-address.repository.js';

@Injectable()
export class CustomerAddressService {
  constructor(private readonly repository: CustomerAddressRepository) {}

  // رکوردهای مالک را به قرارداد پاسخ عمومی آدرس تبدیل می‌کند.
  async list(customerId: string): Promise<CustomerAddressResponseDto[]> {
    return (await this.repository.list(customerId)).map(toResponse);
  }

  // پیش از ساخت، سازگاری شهر و استان را کنترل می‌کند.
  async create(customerId: string, input: CreateCustomerAddressInput): Promise<CustomerAddressResponseDto> {
    if (!(await this.repository.locationMatches(input.cityId, input.provinceId))) {
      throw new CustomerAddressError('LOCATION_MISMATCH');
    }
    const created = await this.repository.createWithinLimit(customerId, input);
    if (created === null) throw new CustomerAddressError('ADDRESS_LIMIT_REACHED');
    return toResponse(created);
  }

  // تغییر جغرافیایی ناقص را با رابطه فعلی ترکیب و سپس دوباره اعتبارسنجی می‌کند.
  async update(customerId: string, addressId: string, input: UpdateCustomerAddressInput): Promise<CustomerAddressResponseDto> {
    const current = await this.repository.findOwned(customerId, addressId);
    if (current === null) throw new CustomerAddressError('ADDRESS_NOT_FOUND');
    const cityId = input.cityId ?? current.cityId;
    const provinceId = input.provinceId ?? current.city.provinceId;
    if (!(await this.repository.locationMatches(cityId, provinceId))) {
      throw new CustomerAddressError('LOCATION_MISMATCH');
    }
    return toResponse(await this.repository.update(customerId, addressId, input, cityId));
  }

  // حذف را به مالک محدود و نتیجه نبودن شناسه را با پاسخ یکسان پنهان می‌کند.
  async remove(customerId: string, addressId: string): Promise<void> {
    const result = await this.repository.delete(customerId, addressId);
    if (result.count !== 1) throw new CustomerAddressError('ADDRESS_NOT_FOUND');
  }
}

// رکورد رابطه‌ای Prisma را به DTO با تاریخ‌های ISO محدود می‌کند.
function toResponse(record: Awaited<ReturnType<CustomerAddressRepository['list']>>[number]): CustomerAddressResponseDto {
  return {
    id: record.id,
    title: record.title,
    provinceId: record.city.province.id,
    provinceName: record.city.province.name,
    cityId: record.cityId,
    cityName: record.city.name,
    addressLine: record.addressLine,
    plaque: record.plaque,
    postalCode: record.postalCode,
    unit: record.unit,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}
