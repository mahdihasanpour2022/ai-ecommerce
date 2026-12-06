BEGIN;

-- دادهٔ مرجع استان را با شناسهٔ پایدار و نام یکتا برای seed نسخه‌بندی‌شده آماده می‌کند.
CREATE TABLE "provinces" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "provinces_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "provinces_name_key" UNIQUE ("name")
);

-- هر شهر مرجع را به یک استان متصل و واکشی وابسته را با ترتیب پایدار پشتیبانی می‌کند.
CREATE TABLE "cities" (
    "id" UUID NOT NULL,
    "province_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "cities_province_name_id_idx"
    ON "cities"("province_id", "name", "id");

-- آدرس را فقط به مالک و شهر معتبر متصل و مرزهای قرارداد متنی را در پایگاه‌داده enforce می‌کند.
CREATE TABLE "customer_addresses" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" UUID NOT NULL,
    "city_id" UUID NOT NULL,
    "title" VARCHAR(80) NOT NULL,
    "address_line" VARCHAR(500) NOT NULL,
    "plaque" VARCHAR(20) NOT NULL,
    "unit" VARCHAR(20),
    "postal_code" VARCHAR(10) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "customer_addresses_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "customer_addresses_title_check"
        CHECK ("title" = btrim("title") AND char_length("title") BETWEEN 1 AND 80),
    CONSTRAINT "customer_addresses_address_line_check"
        CHECK ("address_line" = btrim("address_line") AND char_length("address_line") BETWEEN 1 AND 500),
    CONSTRAINT "customer_addresses_plaque_check"
        CHECK ("plaque" = btrim("plaque") AND char_length("plaque") BETWEEN 1 AND 20),
    CONSTRAINT "customer_addresses_unit_check"
        CHECK ("unit" IS NULL OR ("unit" = btrim("unit") AND char_length("unit") BETWEEN 1 AND 20)),
    CONSTRAINT "customer_addresses_postal_code_check"
        CHECK ("postal_code" ~ '^[0-9]{10}$'),
    CONSTRAINT "customer_addresses_timestamps_check"
        CHECK ("updated_at" >= "created_at")
);

-- فهرست آدرس‌های هر مشتری را بدون پیمایش کل جدول قابل واکشی می‌کند.
CREATE INDEX "customer_addresses_customer_id_idx"
    ON "customer_addresses"("customer_id");

ALTER TABLE "cities"
    ADD CONSTRAINT "cities_province_id_fkey"
    FOREIGN KEY ("province_id") REFERENCES "provinces"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION;

ALTER TABLE "customer_addresses"
    ADD CONSTRAINT "customer_addresses_customer_id_fkey"
    FOREIGN KEY ("customer_id") REFERENCES "customers"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION;

ALTER TABLE "customer_addresses"
    ADD CONSTRAINT "customer_addresses_city_id_fkey"
    FOREIGN KEY ("city_id") REFERENCES "cities"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION;

COMMIT;
