import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import type { AdminAccessResponseDto } from './admin-access.dto.js';
import { AdminAccessError } from './admin-access.errors.js';

const ACCESS_ROLE_CODES = ['ADMIN', 'SUPER_ADMIN'] as const;

@Injectable()
export class AdminAccessRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<AdminAccessResponseDto[]> {
    const admins = await this.prisma.adminUser.findMany({
      where: {
        disabledAt: null,
        roles: { some: { role: { code: { in: [...ACCESS_ROLE_CODES] } } } },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        mobile: true,
        displayName: true,
        createdAt: true,
        sessions: {
          orderBy: { lastUsedAt: 'desc' },
          take: 1,
          select: { lastUsedAt: true },
        },
        roles: {
          where: { role: { code: { in: [...ACCESS_ROLE_CODES] } } },
          select: { role: { select: { code: true } } },
        },
      },
    });
    return admins.map((admin) => this.toResponse(admin));
  }

  // قفل تراکنشی موبایل، نتیجه درخواست‌های هم‌زمان create و re-enable را قطعی می‌کند.
  async createOrReenable(mobile: string, displayName: string): Promise<AdminAccessResponseDto> {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT pg_advisory_xact_lock(hashtextextended(${mobile}, 0))::text AS lock_result
        `;
        const role = await transaction.role.findUnique({
          where: { code: 'ADMIN' },
          select: { id: true },
        });
        if (role === null) throw new Error('Required ADMIN role is unavailable.');

        const existing = await transaction.adminUser.findUnique({
          where: { mobile },
          select: { id: true, disabledAt: true },
        });
        if (existing?.disabledAt === null) {
          throw new AdminAccessError('ADMIN_ACCESS_ALREADY_EXISTS');
        }

        const admin =
          existing === null
            ? await transaction.adminUser.create({
                data: { mobile, displayName, roles: { create: { roleId: role.id } } },
                select: {
                  id: true,
                  mobile: true,
                  displayName: true,
                  createdAt: true,
                  sessions: {
                    orderBy: { lastUsedAt: 'desc' },
                    take: 1,
                    select: { lastUsedAt: true },
                  },
                },
              })
            : await transaction.adminUser.update({
                where: { id: existing.id },
                data: {
                  disabledAt: null,
                  displayName,
                  roles: {
                    deleteMany: {},
                    create: { roleId: role.id },
                  },
                },
                select: {
                  id: true,
                  mobile: true,
                  displayName: true,
                  createdAt: true,
                  sessions: {
                    orderBy: { lastUsedAt: 'desc' },
                    take: 1,
                    select: { lastUsedAt: true },
                  },
                },
              });

        return {
          id: admin.id,
          mobile: admin.mobile,
          displayName: admin.displayName,
          role: 'ADMIN',
          createdAt: admin.createdAt,
          lastVisitedAt: admin.sessions[0]?.lastUsedAt ?? null,
        };
      });
    } catch (error) {
      if (error instanceof AdminAccessError) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AdminAccessError('ADMIN_ACCESS_ALREADY_EXISTS');
      }
      throw error;
    }
  }

  // غیرفعال‌سازی هویت، Challengeهای باز و Sessionهای جاری را در یک transaction جمع می‌کند.
  async revoke(id: string, now = new Date()): Promise<void> {
    await this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT id FROM admin_users WHERE id = ${id}::uuid FOR UPDATE
      `;
      const admin = await transaction.adminUser.findUnique({
        where: { id },
        select: {
          disabledAt: true,
          roles: {
            where: { role: { code: { in: [...ACCESS_ROLE_CODES] } } },
            select: { role: { select: { code: true } } },
          },
        },
      });
      if (admin === null || admin.disabledAt !== null) {
        throw new AdminAccessError('ADMIN_ACCESS_NOT_FOUND');
      }
      if (admin.roles.some(({ role }) => role.code === 'SUPER_ADMIN')) {
        throw new AdminAccessError('SUPER_ADMIN_OPERATION_RESTRICTED');
      }
      if (!admin.roles.some(({ role }) => role.code === 'ADMIN')) {
        throw new AdminAccessError('ADMIN_ACCESS_NOT_FOUND');
      }

      await transaction.adminUser.update({ where: { id }, data: { disabledAt: now } });
      await transaction.adminOtpChallenge.updateMany({
        where: { adminUserId: id, verifiedAt: null, invalidatedAt: null },
        data: { invalidatedAt: now, updatedAt: now },
      });
      await transaction.authSession.updateMany({
        where: { adminUserId: id, revokedAt: null, expiresAt: { gt: now } },
        data: { revokedAt: now, updatedAt: now },
      });
    });
  }

  private toResponse(admin: {
    readonly id: string;
    readonly mobile: string;
    readonly displayName: string | null;
    readonly createdAt: Date;
    readonly sessions: readonly { readonly lastUsedAt: Date }[];
    readonly roles: readonly { readonly role: { readonly code: string } }[];
  }): AdminAccessResponseDto {
    const role = admin.roles.some(({ role: item }) => item.code === 'SUPER_ADMIN')
      ? 'SUPER_ADMIN'
      : 'ADMIN';
    return {
      id: admin.id,
      mobile: admin.mobile,
      displayName: admin.displayName,
      role,
      createdAt: admin.createdAt,
      lastVisitedAt: admin.sessions[0]?.lastUsedAt ?? null,
    };
  }
}
