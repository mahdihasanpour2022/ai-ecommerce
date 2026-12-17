import { Injectable } from '@nestjs/common';

import type {
  CustomerListQuery,
  CustomerListResponseDto,
  CustomerSummaryDto,
} from './customer-management.dto.js';
import type { CustomerListRecord } from './customer-management.repository.js';
import { CustomerManagementRepository } from './customer-management.repository.js';

@Injectable()
export class CustomerManagementService {
  constructor(private readonly repository: CustomerManagementRepository) {}

  // داده پایدار را به DTO حداقلی و مستقل از نشست‌ها نگاشت می‌دهد.
  async list(query: CustomerListQuery): Promise<CustomerListResponseDto> {
    const { rows, totalItems } = await this.repository.list(query);
    return {
      items: rows.map(toCustomerSummaryDto),
      page: query.page,
      pageSize: query.pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / query.pageSize),
    };
  }
}

// وضعیت حساب و تاریخ‌ها را فقط از فیلدهای پایدار به قرارداد خروجی نگاشت می‌دهد.
function toCustomerSummaryDto(customer: CustomerListRecord): CustomerSummaryDto {
  return {
    id: customer.id,
    firstName: customer.firstName,
    lastName: customer.lastName,
    mobile: customer.mobile.replace(/^\+98(?=9\d{9}$)/u, '0'),
    accountStatus: customer.disabledAt === null ? 'ACTIVE' : 'DISABLED',
    orderCount: customer._count.orders,
    createdAt: customer.createdAt.toISOString(),
    lastLoginAt: customer.lastLoginAt?.toISOString() ?? null,
  };
}
