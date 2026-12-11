BEGIN;

-- هویت ادمین را برای گذار بدون حذف credentialهای قبلی، پذیرای موبایل canonical می‌کند.
ALTER TABLE "admin_users"
    ADD COLUMN "mobile" VARCHAR(13),
    ALTER COLUMN "email" DROP NOT NULL,
    ALTER COLUMN "username" DROP NOT NULL,
    ALTER COLUMN "display_name" DROP NOT NULL,
    ALTER COLUMN "password_hash" DROP NOT NULL;

ALTER TABLE "admin_users"
    ADD CONSTRAINT "admin_users_mobile_canonical_check" CHECK (
        "mobile" IS NULL OR "mobile" ~ '^\+989[0-9]{9}$'
    );

CREATE UNIQUE INDEX "admin_users_mobile_key" ON "admin_users"("mobile");

CREATE TYPE "admin_otp_delivery_status" AS ENUM ('PENDING', 'ACCEPTED', 'FAILED', 'UNKNOWN');

-- چالش OTP ادمین را مستقل از Customer و با نگه‌داری فقط hash/digest ایجاد می‌کند.
CREATE TABLE "admin_otp_challenges" (
    "id" UUID NOT NULL,
    "admin_user_id" UUID NOT NULL,
    "flow_token_hash" BYTEA NOT NULL,
    "otp_digest" BYTEA NOT NULL,
    "delivery_status" "admin_otp_delivery_status" NOT NULL DEFAULT 'PENDING',
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "resend_available_at" TIMESTAMPTZ(3) NOT NULL,
    "failed_attempt_count" INTEGER NOT NULL DEFAULT 0,
    "verified_at" TIMESTAMPTZ(3),
    "invalidated_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "admin_otp_challenges_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "admin_otp_challenges_flow_token_hash_length_check" CHECK (
        octet_length("flow_token_hash") = 32
    ),
    CONSTRAINT "admin_otp_challenges_otp_digest_length_check" CHECK (
        octet_length("otp_digest") = 32
    ),
    CONSTRAINT "admin_otp_challenges_failed_attempt_count_check" CHECK (
        "failed_attempt_count" BETWEEN 0 AND 5
    ),
    CONSTRAINT "admin_otp_challenges_timing_check" CHECK (
        "expires_at" > "created_at"
        AND "resend_available_at" > "created_at"
        AND "resend_available_at" <= "expires_at"
        AND "updated_at" >= "created_at"
    ),
    CONSTRAINT "admin_otp_challenges_verified_at_check" CHECK (
        "verified_at" IS NULL
        OR ("verified_at" >= "created_at" AND "verified_at" <= "expires_at")
    ),
    CONSTRAINT "admin_otp_challenges_invalidated_at_check" CHECK (
        "invalidated_at" IS NULL OR "invalidated_at" >= "created_at"
    ),
    CONSTRAINT "admin_otp_challenges_terminal_state_check" CHECK (
        NOT ("verified_at" IS NOT NULL AND "invalidated_at" IS NOT NULL)
    ),
    CONSTRAINT "admin_otp_challenges_delivery_state_check" CHECK (
        ("delivery_status" <> 'FAILED' OR "invalidated_at" IS NOT NULL)
        AND ("verified_at" IS NULL OR "delivery_status" IN ('ACCEPTED', 'UNKNOWN'))
        AND ("delivery_status" <> 'PENDING' OR "verified_at" IS NULL)
    )
);

-- throttle موبایل فقط کلید HMAC را ذخیره می‌کند تا شمارهٔ خام در جدول rate limit تکرار نشود.
CREATE TABLE "admin_otp_mobile_throttles" (
    "mobile_key" BYTEA NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_otp_mobile_throttles_pkey" PRIMARY KEY ("mobile_key"),
    CONSTRAINT "admin_otp_mobile_throttles_mobile_key_length_check" CHECK (
        octet_length("mobile_key") = 32
    )
);

CREATE UNIQUE INDEX "admin_otp_challenges_flow_token_hash_key"
    ON "admin_otp_challenges"("flow_token_hash");
CREATE INDEX "admin_otp_challenges_admin_user_created_at_idx"
    ON "admin_otp_challenges"("admin_user_id", "created_at");
CREATE INDEX "admin_otp_challenges_expires_at_idx"
    ON "admin_otp_challenges"("expires_at");
CREATE UNIQUE INDEX "admin_otp_challenges_one_open_per_admin_user"
    ON "admin_otp_challenges"("admin_user_id")
    WHERE "verified_at" IS NULL AND "invalidated_at" IS NULL;
CREATE INDEX "admin_otp_mobile_throttles_updated_at_idx"
    ON "admin_otp_mobile_throttles"("updated_at");

ALTER TABLE "admin_otp_challenges"
    ADD CONSTRAINT "admin_otp_challenges_admin_user_id_fkey"
    FOREIGN KEY ("admin_user_id") REFERENCES "admin_users"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION;

-- داده‌های مرجع جدید را با شناسهٔ ثابت می‌سازد و هر تعارض شناسه/کد را متوقف می‌کند.
INSERT INTO "roles" ("id", "code", "created_at", "updated_at")
VALUES ('00000000-0000-4000-8000-000000000002', 'ADMIN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "permissions" ("id", "code", "created_at", "updated_at")
VALUES ('00000000-0000-4000-8000-000000000008', 'admin.access.manage', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM roles
        WHERE id = '00000000-0000-4000-8000-000000000002' AND code = 'ADMIN'
    ) OR (SELECT count(*) FROM roles WHERE code = 'ADMIN') <> 1 THEN
        RAISE EXCEPTION 'ADMIN role reference conflict';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM permissions
        WHERE id = '00000000-0000-4000-8000-000000000008'
          AND code = 'admin.access.manage'
    ) OR (SELECT count(*) FROM permissions WHERE code = 'admin.access.manage') <> 1 THEN
        RAISE EXCEPTION 'admin.access.manage permission reference conflict';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM (VALUES
            ('admin.access'),
            ('catalog.read'),
            ('catalog.manage'),
            ('inventory.update'),
            ('product.media.manage'),
            ('settings.price.display.unit.update')
        ) AS expected(code)
        LEFT JOIN permissions p ON p.code = expected.code
        WHERE p.id IS NULL
    ) THEN
        RAISE EXCEPTION 'ADMIN permission reference is missing';
    END IF;

    IF (SELECT count(*) FROM roles WHERE code = 'SUPER_ADMIN') <> 1 THEN
        RAISE EXCEPTION 'SUPER_ADMIN role reference is missing or duplicated';
    END IF;
END;
$$;

INSERT INTO "role_permissions" ("role_id", "permission_id", "granted_at")
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r.code = 'ADMIN'
  AND p.code IN (
      'admin.access',
      'catalog.read',
      'catalog.manage',
      'inventory.update',
      'product.media.manage',
      'settings.price.display.unit.update'
  )
ON CONFLICT ("role_id", "permission_id") DO NOTHING;

INSERT INTO "role_permissions" ("role_id", "permission_id", "granted_at")
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r.code = 'SUPER_ADMIN' AND p.code = 'admin.access.manage'
ON CONFLICT ("role_id", "permission_id") DO NOTHING;

-- ماتریس نهایی grantها را دقیق بررسی می‌کند تا دسترسی مدیریت فقط برای Super Admin بماند.
DO $$
BEGIN
    IF (
        SELECT count(*)
        FROM role_permissions rp
        JOIN roles r ON r.id = rp.role_id
        JOIN permissions p ON p.id = rp.permission_id
        WHERE r.code = 'ADMIN'
          AND p.code IN (
              'admin.access',
              'catalog.read',
              'catalog.manage',
              'inventory.update',
              'product.media.manage',
              'settings.price.display.unit.update'
          )
    ) <> 6 OR (
        SELECT count(*)
        FROM role_permissions rp
        JOIN roles r ON r.id = rp.role_id
        WHERE r.code = 'ADMIN'
    ) <> 6 THEN
        RAISE EXCEPTION 'ADMIN grants are missing, duplicated, or unexpected';
    END IF;

    IF (
        SELECT count(*)
        FROM role_permissions rp
        JOIN roles r ON r.id = rp.role_id
        JOIN permissions p ON p.id = rp.permission_id
        WHERE r.code = 'SUPER_ADMIN' AND p.code = 'admin.access.manage'
    ) <> 1 OR EXISTS (
        SELECT 1
        FROM role_permissions rp
        JOIN roles r ON r.id = rp.role_id
        JOIN permissions p ON p.id = rp.permission_id
        WHERE r.code <> 'SUPER_ADMIN' AND p.code = 'admin.access.manage'
    ) THEN
        RAISE EXCEPTION 'admin.access.manage grant boundary is invalid';
    END IF;
END;
$$;

COMMIT;
