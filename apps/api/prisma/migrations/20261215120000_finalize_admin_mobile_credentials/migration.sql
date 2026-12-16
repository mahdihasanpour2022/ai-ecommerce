BEGIN;

-- پیش از حذف credential قدیمی، نبود موبایل در هر هویت ادمین را بدون تغییر داده متوقف می‌کند.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM "admin_users"
        WHERE "mobile" IS NULL
    ) THEN
        RAISE EXCEPTION 'All Admin users must have a mobile before finalizing mobile credentials';
    END IF;
END;
$$;

ALTER TABLE "admin_users"
    ALTER COLUMN "mobile" SET NOT NULL,
    DROP COLUMN "email",
    DROP COLUMN "username",
    DROP COLUMN "password_hash";

DROP TABLE "admin_login_throttles";

COMMIT;
