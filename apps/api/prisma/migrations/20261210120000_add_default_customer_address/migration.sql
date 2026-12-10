BEGIN;

-- وضعیت پیش‌فرض را برای همهٔ آدرس‌ها صریح می‌کند و داده‌های فعلی را با قدیمی‌ترین آدرس هر مشتری سازگار می‌سازد.
ALTER TABLE "customer_addresses"
    ADD COLUMN "is_default" BOOLEAN NOT NULL DEFAULT false;

WITH ranked_addresses AS (
    SELECT
        "id",
        ROW_NUMBER() OVER (
            PARTITION BY "customer_id"
            ORDER BY "created_at" ASC, "id" ASC
        ) AS address_rank
    FROM "customer_addresses"
)
UPDATE "customer_addresses" AS address
SET "is_default" = true
FROM ranked_addresses
WHERE address."id" = ranked_addresses."id"
  AND ranked_addresses.address_rank = 1;

-- پایگاه‌داده اجازه نمی‌دهد دو آدرس پیش‌فرض برای یک مشتری ثبت شود.
CREATE UNIQUE INDEX "customer_addresses_one_default_per_customer_idx"
    ON "customer_addresses"("customer_id")
    WHERE "is_default" = true;

COMMIT;
