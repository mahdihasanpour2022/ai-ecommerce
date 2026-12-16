import { Injectable } from '@nestjs/common';

import type { AdminAccessResponseDto, CreateAdminAccessInput } from './admin-access.dto.js';
import { AdminAccessRepository } from './admin-access.repository.js';

@Injectable()
export class AdminAccessService {
  constructor(private readonly repository: AdminAccessRepository) {}

  list(): Promise<AdminAccessResponseDto[]> {
    return this.repository.list();
  }

  create(input: CreateAdminAccessInput): Promise<AdminAccessResponseDto> {
    return this.repository.createOrReenable(
      input.mobile,
      `${input.firstName} ${input.lastName}`,
    );
  }

  revoke(id: string): Promise<void> {
    return this.repository.revoke(id);
  }
}
