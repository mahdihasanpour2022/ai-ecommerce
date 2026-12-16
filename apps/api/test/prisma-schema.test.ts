import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, test } from 'node:test';

const apiRoot = process.cwd();
const schema = readFileSync(resolve(apiRoot, 'prisma/schema.prisma'), 'utf8');
const adminMigration = readFileSync(
  resolve(
    apiRoot,
    'prisma/migrations/20260828000000_add_admin_identity_and_sessions/migration.sql',
  ),
  'utf8',
);
const catalogMigration = readFileSync(
  resolve(
    apiRoot,
    'prisma/migrations/20260903200725_add_clothing_catalog_foundation/migration.sql',
  ),
  'utf8',
);
const usernameMigration = readFileSync(
  resolve(apiRoot, 'prisma/migrations/20260905120000_add_admin_username/migration.sql'),
  'utf8',
);
const finalAdminCredentialMigration = readFileSync(
  resolve(
    apiRoot,
    'prisma/migrations/20261215120000_finalize_admin_mobile_credentials/migration.sql',
  ),
  'utf8',
);
const categoryImageMigration = readFileSync(
  resolve(apiRoot, 'prisma/migrations/20260919172105_add_category_images/migration.sql'),
  'utf8',
);
const productPricingMigration = readFileSync(
  resolve(apiRoot, 'prisma/migrations/20261016000000_move_pricing_to_products/migration.sql'),
  'utf8',
);
const customerAuthMigration = readFileSync(
  resolve(
    apiRoot,
    'prisma/migrations/20261117180000_add_customer_authentication_foundation/migration.sql',
  ),
  'utf8',
);
const customerFavoriteMigration = readFileSync(
  resolve(
    apiRoot,
    'prisma/migrations/20261119120000_add_customer_favorite_items/migration.sql',
  ),
  'utf8',
);

const approvedModels = [
  'AdminOtpChallenge',
  'AdminOtpMobileThrottle',
  'AdminUser',
  'Role',
  'Permission',
  'AdminUserRole',
  'RolePermission',
  'AuthSession',
  'RefreshToken',
  'AuthSessionRefreshThrottle',
  'Customer',
  'CustomerOtpChallenge',
  'CustomerRegistrationGrant',
  'CustomerAuthSession',
  'CustomerRefreshToken',
  'CustomerOtpMobileThrottle',
  'CustomerAuthSessionRefreshThrottle',
  'CustomerFavoriteItem',
  'CustomerAddress',
  'Province',
  'City',
  'Category',
  'CategoryImage',
  'CategoryImageCleanup',
  'Banner',
  'BannerImageCleanup',
  'Cart',
  'CartItem',
  'CheckoutDraft',
  'Order',
  'OrderItem',
  'Product',
  'ProductVariant',
  'ProductColorOption',
  'ProductSizeOption',
  'ProductTagOption',
  'Inventory',
  'ProductImage',
  'ProductImageCleanup',
  'ProductRating',
  'ProductReview',
  'PriceDisplaySetting',
];

const approvedTables = [
  'admin_users',
  'roles',
  'permissions',
  'admin_user_roles',
  'role_permissions',
  'auth_sessions',
  'refresh_tokens',
  'admin_login_throttles',
  'auth_session_refresh_throttles',
];

const approvedCatalogTables = [
  'categories',
  'products',
  'product_variants',
  'inventories',
  'product_images',
  'product_image_cleanups',
  'price_display_settings',
];

const approvedCustomerAuthTables = [
  'customers',
  'customer_otp_challenges',
  'customer_registration_grants',
  'customer_auth_sessions',
  'customer_refresh_tokens',
  'customer_otp_mobile_throttles',
  'customer_auth_session_refresh_throttles',
];

void describe('Prisma schema and reviewed migrations', () => {
  void test('contains exactly the approved Admin, Customer and catalog Prisma models', () => {
    const actualModels = [...schema.matchAll(/^model\s+(\w+)\s+\{/gm)].map((match) => match[1]);

    assert.deepEqual(actualModels.sort(), [...approvedModels].sort());
  });

  void test('creates only the nine approved application tables additively', () => {
    const actualTables = [...adminMigration.matchAll(/^CREATE TABLE "([^"]+)"/gm)].map(
      (match) => match[1],
    );

    assert.deepEqual(actualTables.sort(), [...approvedTables].sort());
    assert.match(adminMigration, /^BEGIN;/);
    assert.match(adminMigration, /COMMIT;\s*$/);
    assert.doesNotMatch(adminMigration, /\b(?:DROP|TRUNCATE)\b/i);
    assert.doesNotMatch(adminMigration, /ALTER\s+(?:COLUMN|TYPE)\b/i);
  });

  void test('keeps security-critical native invariants in reviewed SQL', () => {
    const requiredDatabaseObjects = [
      'admin_users_email_canonical_check',
      'auth_sessions_csrf_hash_length_check',
      'refresh_tokens_token_hash_length_check',
      'refresh_tokens_recovery_envelope_check',
      'admin_login_throttles_identifier_key_length_check',
      'refresh_tokens_replacement_fkey',
      'refresh_tokens_one_current_per_session',
    ];

    for (const databaseObject of requiredDatabaseObjects) {
      assert.match(adminMigration, new RegExp(`"${databaseObject}"`));
    }

    assert.match(adminMigration, /WHERE "rotated_at" IS NULL AND "revoked_at" IS NULL;/);
    assert.match(adminMigration, /FOREIGN KEY \("replaced_by_token_id", "session_id"\)/);
    assert.match(adminMigration, /octet_length\("recovery_nonce"\) = 12/);
    assert.match(adminMigration, /octet_length\("recovery_auth_tag"\) = 16/);
  });

  void test('creates only the seven approved Customer authentication tables additively', () => {
    const actualTables = [...customerAuthMigration.matchAll(/^CREATE TABLE "([^"]+)"/gm)].map(
      (match) => match[1],
    );

    assert.deepEqual(actualTables.sort(), [...approvedCustomerAuthTables].sort());
    assert.match(customerAuthMigration, /^BEGIN;/u);
    assert.match(customerAuthMigration, /COMMIT;\s*$/u);
    assert.doesNotMatch(customerAuthMigration, /\b(?:DROP|TRUNCATE)\b/iu);
    assert.doesNotMatch(customerAuthMigration, /ALTER\s+(?:COLUMN|TYPE)\b/iu);
  });

  void test('keeps Customer authentication security invariants in reviewed SQL', () => {
    const requiredDatabaseObjects = [
      'customers_mobile_canonical_check',
      'customers_first_name_check',
      'customer_otp_challenges_flow_token_hash_length_check',
      'customer_otp_challenges_otp_digest_length_check',
      'customer_otp_challenges_delivery_state_check',
      'customer_otp_challenges_one_open_per_mobile',
      'customer_registration_grants_flow_token_hash_length_check',
      'customer_auth_sessions_csrf_hash_length_check',
      'customer_refresh_tokens_token_hash_length_check',
      'customer_refresh_tokens_recovery_envelope_check',
      'customer_refresh_tokens_replacement_fkey',
      'customer_refresh_tokens_one_current_per_session',
      'customer_otp_mobile_throttles_mobile_key_length_check',
    ];

    for (const databaseObject of requiredDatabaseObjects) {
      assert.match(customerAuthMigration, new RegExp(`"${databaseObject}"`));
    }

    assert.match(
      customerAuthMigration,
      /CREATE TYPE "customer_otp_delivery_status" AS ENUM \('PENDING', 'ACCEPTED', 'FAILED', 'UNKNOWN'\)/u,
    );
    assert.match(
      customerAuthMigration,
      /WHERE "verified_at" IS NULL AND "invalidated_at" IS NULL;/u,
    );
    assert.match(
      customerAuthMigration,
      /WHERE "rotated_at" IS NULL AND "revoked_at" IS NULL;/u,
    );
    assert.match(customerAuthMigration, /FOREIGN KEY \("replaced_by_token_id", "session_id"\)/u);
  });

  // migration علاقه‌مندی باید فقط ساختار افزایشی و قیود مالکیت داده را اضافه کند.
  void test('adds only the Customer Favorite association and its required constraints', () => {
    const actualTables = [...customerFavoriteMigration.matchAll(/^CREATE TABLE "([^"]+)"/gmu)].map(
      (match) => match[1],
    );

    assert.deepEqual(actualTables, ['customer_favorite_items']);
    assert.match(customerFavoriteMigration, /^BEGIN;/u);
    assert.match(customerFavoriteMigration, /"customer_favorite_items_pkey"/u);
    assert.match(customerFavoriteMigration, /"customer_favorite_items_customer_created_product_idx"/u);
    assert.match(customerFavoriteMigration, /"customer_favorite_items_product_id_idx"/u);
    assert.equal(
      (customerFavoriteMigration.match(/ON DELETE CASCADE ON UPDATE NO ACTION/gu) ?? []).length,
      2,
    );
    assert.match(customerFavoriteMigration, /COMMIT;\s*$/u);
    assert.doesNotMatch(customerFavoriteMigration, /\b(?:DROP|TRUNCATE)\b/iu);
  });

  void test('records the historical Admin username backfill migration', () => {
    assert.match(usernameMigration, /^BEGIN;/u);
    assert.match(usernameMigration, /ADD COLUMN "username" VARCHAR\(20\)/u);
    assert.match(usernameMigration, /'legacy_' \|\| left\(replace\("id"::text/u);
    assert.match(usernameMigration, /ALTER COLUMN "username" SET NOT NULL/u);
    assert.match(usernameMigration, /\^\[a-z0-9_\]\{3,20\}\$/u);
    assert.match(usernameMigration, /"admin_users_username_key"/u);
    assert.match(usernameMigration, /COMMIT;\s*$/u);
    assert.doesNotMatch(usernameMigration, /\b(?:DROP|TRUNCATE)\b/iu);
  });

  void test('finalizes the required mobile-only Admin credential without unsafe backfill', () => {
    assert.match(schema, /mobile\s+String\s+@unique\(map: "admin_users_mobile_key"\)/u);
    assert.doesNotMatch(schema, /\b(?:email|username|passwordHash)\b/u);
    assert.doesNotMatch(schema, /model AdminLoginThrottle/u);
    assert.match(finalAdminCredentialMigration, /^BEGIN;/u);
    assert.match(
      finalAdminCredentialMigration,
      /WHERE "mobile" IS NULL/u,
    );
    assert.match(finalAdminCredentialMigration, /RAISE EXCEPTION/u);
    assert.match(finalAdminCredentialMigration, /ALTER COLUMN "mobile" SET NOT NULL/u);
    assert.match(finalAdminCredentialMigration, /DROP COLUMN "email"/u);
    assert.match(finalAdminCredentialMigration, /DROP COLUMN "username"/u);
    assert.match(finalAdminCredentialMigration, /DROP COLUMN "password_hash"/u);
    assert.match(finalAdminCredentialMigration, /DROP TABLE "admin_login_throttles"/u);
    assert.match(finalAdminCredentialMigration, /COMMIT;\s*$/u);
  });

  void test('inserts only the approved Sprint 1 RBAC reference grant', () => {
    assert.match(adminMigration, /'SUPER_ADMIN'/);
    assert.match(adminMigration, /'admin\.access'/);
    assert.equal((adminMigration.match(/INSERT INTO "roles"/g) ?? []).length, 1);
    assert.equal((adminMigration.match(/INSERT INTO "permissions"/g) ?? []).length, 1);
    assert.equal((adminMigration.match(/INSERT INTO "role_permissions"/g) ?? []).length, 1);
  });

  void test('creates exactly the seven approved catalog tables additively', () => {
    const actualTables = [...catalogMigration.matchAll(/^CREATE TABLE "([^"]+)"/gm)].map(
      (match) => match[1],
    );

    assert.deepEqual(actualTables.sort(), [...approvedCatalogTables].sort());
    assert.match(catalogMigration, /^BEGIN;/);
    assert.match(catalogMigration, /COMMIT;\s*$/);
    assert.doesNotMatch(catalogMigration, /\b(?:DROP|TRUNCATE)\b/i);
    assert.doesNotMatch(catalogMigration, /permissions_code_format_check/);
  });

  void test('keeps catalog PostgreSQL invariants in reviewed SQL', () => {
    const requiredDatabaseObjects = [
      'categories_parent_id_name_key_key',
      'product_variants_product_size_color_key',
      'product_images_product_id_position_key',
      'categories_tree_guard',
      'products_integrity_check',
      'inventories_version_guard',
      'product_images_order_check',
      'price_display_settings_singleton_guard',
    ];

    for (const databaseObject of requiredDatabaseObjects) {
      assert.match(catalogMigration, new RegExp(`"${databaseObject}"`));
    }

    assert.equal((catalogMigration.match(/NULLS NOT DISTINCT/g) ?? []).length, 2);
    assert.match(catalogMigration, /DEFERRABLE INITIALLY IMMEDIATE/);
    assert.match(catalogMigration, /DEFERRABLE INITIALLY DEFERRED/);
    assert.match(catalogMigration, /pg_advisory_xact_lock\(1120002, 1\)/);
  });

  void test('registers only convention-compatible catalog permission codes', () => {
    const permissionCodes = [
      'catalog.read',
      'catalog.manage',
      'inventory.update',
      'product.media.manage',
      'settings.price.display.unit.update',
    ];

    for (const permissionCode of permissionCodes) {
      assert.match(catalogMigration, new RegExp(`'${permissionCode.replaceAll('.', '\\.')}'`));
    }
    assert.doesNotMatch(catalogMigration, /'product-media\.manage'/);
    assert.doesNotMatch(catalogMigration, /'settings\.price-display-unit\.update'/);
  });

  void test('adds only the two approved Category Image tables with bounded metadata', () => {
    const actualTables = [...categoryImageMigration.matchAll(/^CREATE TABLE "([^"]+)"/gm)].map(
      (match) => match[1],
    );

    assert.deepEqual(actualTables.sort(), ['category_image_cleanups', 'category_images']);
    assert.match(categoryImageMigration, /"category_images_category_id_key"/u);
    assert.match(categoryImageMigration, /"category_images_storage_key_key"/u);
    assert.match(categoryImageMigration, /"category_image_cleanups_storage_key_key"/u);
    assert.match(categoryImageMigration, /"category_images_category_id_fkey"/u);
    assert.match(categoryImageMigration, /"byte_size" BETWEEN 1 AND 409599/u);
    assert.match(categoryImageMigration, /"width"::BIGINT \* "height"::BIGINT <= 25000000/u);
    assert.doesNotMatch(categoryImageMigration, /\b(?:DROP|TRUNCATE)\b/iu);
  });

  void test('moves canonical pricing from Variant to Product with bounded discount', () => {
    assert.match(schema, /originalPriceRial\s+BigInt/u);
    assert.match(schema, /discountPercent\s+Int/u);
    assert.doesNotMatch(schema, /model ProductVariant \{[^}]*priceRial/su);
    assert.match(productPricingMigration, /MIN\(variant\."price_rial"\)/u);
    assert.match(productPricingMigration, /"products_original_price_rial_check"/u);
    assert.match(productPricingMigration, /"products_discount_percent_check"/u);
    assert.match(productPricingMigration, /DROP COLUMN "price_rial"/u);
  });
});
