import { generateKeyPairSync } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import {
  parseEnvironment,
  type ApiEnvironment,
  type RuntimeEnvironment,
} from '../src/config/environment';

const keyPair = generateKeyPairSync('ed25519');
const privateKey = keyPair.privateKey.export({ format: 'pem', type: 'pkcs8' }).toString();
const publicKey = keyPair.publicKey.export({ format: 'pem', type: 'spki' }).toString();

export function validEnvironmentSource(
  overrides: Readonly<Record<string, string | undefined>> = {},
): Record<string, string | undefined> {
  return {
    NODE_ENV: 'test',
    DATABASE_URL:
      process.env.TEST_DATABASE_URL ??
      'postgresql://e_commerce:e_commerce_local_only@localhost:5432/e_commerce_test?schema=public',
    AUTH_JWT_PRIVATE_KEY: privateKey,
    AUTH_JWT_PUBLIC_KEYS: JSON.stringify({ 'test-key': publicKey }),
    AUTH_JWT_ACTIVE_KID: 'test-key',
    CORS_ALLOWED_ORIGINS: 'http://localhost:3001',
    PRODUCT_IMAGE_STORAGE_ROOT: join(tmpdir(), 'e-commerce-test-images'),
    GHASEDAK_API_KEY: 'test-ghasedak-api-key',
    GHASEDAK_OTP_TEMPLATE_NAME: 'Ghasedak',
    CUSTOMER_AUTH_OTP_HMAC_KEY: Buffer.alloc(32, 17).toString('base64'),
    CUSTOMER_AUTH_MOBILE_THROTTLE_HMAC_KEY: Buffer.alloc(32, 19).toString('base64'),
    ADMIN_AUTH_OTP_HMAC_KEY: Buffer.alloc(32, 23).toString('base64'),
    ADMIN_AUTH_MOBILE_THROTTLE_HMAC_KEY: Buffer.alloc(32, 29).toString('base64'),
    AUTH_LOGIN_THROTTLE_HMAC_KEY: Buffer.alloc(32, 7).toString('base64'),
    AUTH_CSRF_ACTIVE_KID: 'test-csrf-key',
    AUTH_CSRF_HMAC_KEYS: JSON.stringify({
      'test-csrf-key': Buffer.alloc(32, 11).toString('base64'),
    }),
    AUTH_REFRESH_RECOVERY_KEYRING: JSON.stringify({
      activeKid: 'test-recovery-key',
      keys: { 'test-recovery-key': Buffer.alloc(32, 13).toString('base64') },
    }),
    ...overrides,
  };
}

export function createTestEnvironment(
  nodeEnv: RuntimeEnvironment = 'test',
  overrides: Readonly<Record<string, string | undefined>> = {},
): ApiEnvironment {
  return parseEnvironment(validEnvironmentSource({ NODE_ENV: nodeEnv, ...overrides }));
}
