import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { parseSuperAdminMobileInput, provisionMobileSuperAdmins, ProvisioningError, } from './super-admin-provisioning.js';
const MOBILE_VARIABLES = ['ADMIN_SUPER_ADMIN_MOBILE_1', 'ADMIN_SUPER_ADMIN_MOBILE_2'];
function requireDatabaseUrl(environment) {
    const value = environment.DATABASE_URL;
    if (value === undefined || value.length === 0)
        throw new ProvisioningError('INVALID_INPUT', 'DATABASE_URL is required.');
    try {
        const url = new URL(value);
        if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.hostname.length === 0 || url.pathname.length <= 1)
            throw new Error('Unsupported database URL.');
    }
    catch {
        throw new ProvisioningError('INVALID_INPUT', 'DATABASE_URL is invalid.');
    }
    return value;
}
// موبایل‌ها را فقط از environment فرایند می‌خواند و پیش از ادامه از آن حذف می‌کند.
function consumeEnvironmentInput(environment) {
    const input = {
        ADMIN_SUPER_ADMIN_MOBILE_1: environment.ADMIN_SUPER_ADMIN_MOBILE_1,
        ADMIN_SUPER_ADMIN_MOBILE_2: environment.ADMIN_SUPER_ADMIN_MOBILE_2,
    };
    for (const variable of MOBILE_VARIABLES)
        delete environment[variable];
    return input;
}
async function provisionUsingDatabase(databaseUrl, input) {
    const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
    try {
        return await provisionMobileSuperAdmins(prisma, input);
    }
    finally {
        await prisma.$disconnect();
    }
}
function safeFailureMessage(error) {
    if (error instanceof ProvisioningError) {
        if (error.code === 'INVALID_INPUT')
            return 'Provisioning failed: required input is invalid.';
        if (error.code === 'REFERENCE_DATA_INVALID')
            return 'Provisioning failed: required authorization data is unavailable.';
        if (error.code === 'STATE_CONFLICT')
            return 'Provisioning failed: existing Admin state conflicts with the request.';
    }
    return 'Provisioning failed: database operation failed.';
}
// مرز CLI هیچ argument نمی‌پذیرد و خروجی را به نتیجهٔ عملیاتی بدون موبایل یا secret محدود می‌کند.
export async function runProvisionSuperAdminsCli(options) {
    const environmentInput = consumeEnvironmentInput(options.environment);
    try {
        if (options.argv.length !== 0)
            throw new ProvisioningError('INVALID_INPUT', 'Command arguments are not accepted.');
        const input = parseSuperAdminMobileInput(environmentInput);
        const result = await (options.provision ?? provisionUsingDatabase)(requireDatabaseUrl(options.environment), input);
        options.io.stdout(`Super Admin provisioning completed: ${result.adminUserIds.length} identities, ${result.createdCount} created, ${result.updatedCount} updated.`);
        return 0;
    }
    catch (error) {
        options.io.stderr(safeFailureMessage(error));
        return 1;
    }
}
