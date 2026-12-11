import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../generated/prisma/client.js';
import {
  parseSuperAdminMobileInput,
  provisionMobileSuperAdmins,
  ProvisioningError,
  type SuperAdminMobileEnvironmentInput,
  type SuperAdminProvisioningResult,
} from './super-admin-provisioning.js';

const MOBILE_VARIABLES = [
  'ADMIN_SUPER_ADMIN_MOBILE_1',
  'ADMIN_SUPER_ADMIN_MOBILE_2',
] as const;

export interface CliIo {
  stdout(message: string): void;
  stderr(message: string): void;
}

export interface CliOptions {
  argv: readonly string[];
  environment: NodeJS.ProcessEnv;
  io: CliIo;
  provision?: (
    databaseUrl: string,
    input: ReturnType<typeof parseSuperAdminMobileInput>,
  ) => Promise<SuperAdminProvisioningResult>;
}

function requireDatabaseUrl(environment: NodeJS.ProcessEnv): string {
  const value = environment.DATABASE_URL;
  if (value === undefined || value.length === 0) {
    throw new ProvisioningError('INVALID_INPUT', 'DATABASE_URL is required.');
  }

  try {
    const url = new URL(value);
    if (
      !['postgres:', 'postgresql:'].includes(url.protocol) ||
      url.hostname.length === 0 ||
      url.pathname.length <= 1
    ) {
      throw new Error('Unsupported database URL.');
    }
  } catch {
    throw new ProvisioningError('INVALID_INPUT', 'DATABASE_URL is invalid.');
  }

  return value;
}

// موبایل‌ها را فقط از environment فرایند می‌خواند و پیش از ادامه از آن حذف می‌کند.
function consumeEnvironmentInput(environment: NodeJS.ProcessEnv): SuperAdminMobileEnvironmentInput {
  const input: SuperAdminMobileEnvironmentInput = {
    ADMIN_SUPER_ADMIN_MOBILE_1: environment.ADMIN_SUPER_ADMIN_MOBILE_1,
    ADMIN_SUPER_ADMIN_MOBILE_2: environment.ADMIN_SUPER_ADMIN_MOBILE_2,
  };

  for (const variable of MOBILE_VARIABLES) delete environment[variable];
  return input;
}

async function provisionUsingDatabase(
  databaseUrl: string,
  input: ReturnType<typeof parseSuperAdminMobileInput>,
): Promise<SuperAdminProvisioningResult> {
  const adapter = new PrismaPg({ connectionString: databaseUrl });
  const prisma = new PrismaClient({ adapter });

  try {
    return await provisionMobileSuperAdmins(prisma, input);
  } finally {
    await prisma.$disconnect();
  }
}

function safeFailureMessage(error: unknown): string {
  if (error instanceof ProvisioningError) {
    switch (error.code) {
      case 'INVALID_INPUT':
        return 'Provisioning failed: required input is invalid.';
      case 'REFERENCE_DATA_INVALID':
        return 'Provisioning failed: required authorization data is unavailable.';
      case 'STATE_CONFLICT':
        return 'Provisioning failed: existing Admin state conflicts with the request.';
    }
  }
  return 'Provisioning failed: database operation failed.';
}

// مرز CLI هیچ argument نمی‌پذیرد و خروجی را به نتیجهٔ عملیاتی بدون موبایل یا secret محدود می‌کند.
export async function runProvisionSuperAdminsCli(options: CliOptions): Promise<number> {
  const environmentInput = consumeEnvironmentInput(options.environment);

  try {
    if (options.argv.length !== 0) {
      throw new ProvisioningError('INVALID_INPUT', 'Command arguments are not accepted.');
    }
    const input = parseSuperAdminMobileInput(environmentInput);
    const databaseUrl = requireDatabaseUrl(options.environment);
    const result = await (options.provision ?? provisionUsingDatabase)(databaseUrl, input);
    options.io.stdout(
      `Super Admin provisioning completed: ${result.adminUserIds.length} identities, ${result.createdCount} created, ${result.updatedCount} updated.`,
    );
    return 0;
  } catch (error) {
    options.io.stderr(safeFailureMessage(error));
    return 1;
  }
}
