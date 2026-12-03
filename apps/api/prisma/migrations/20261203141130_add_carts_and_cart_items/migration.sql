BEGIN;

-- مالکیت یکتای سبد را به مشتری متصل می‌کند و حذف ناخواستهٔ دادهٔ وابسته را محدود نگه می‌دارد.
CREATE TABLE "carts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "carts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "carts_customer_id_key" UNIQUE ("customer_id")
);

-- هر واریانت را با کمیت مثبت و فقط در یک ردیف از سبد نگه می‌دارد.
CREATE TABLE "cart_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cart_id" UUID NOT NULL,
    "variant_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cart_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "cart_items_quantity_positive_check" CHECK ("quantity" > 0),
    CONSTRAINT "cart_items_cart_id_variant_id_key" UNIQUE ("cart_id", "variant_id")
);

-- بررسی وابستگی‌های واریانت را بدون پیمایش کامل ردیف‌های سبد ممکن می‌کند.
CREATE INDEX "cart_items_variant_id_idx" ON "cart_items"("variant_id");

ALTER TABLE "carts"
    ADD CONSTRAINT "carts_customer_id_fkey"
    FOREIGN KEY ("customer_id") REFERENCES "customers"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION;

ALTER TABLE "cart_items"
    ADD CONSTRAINT "cart_items_cart_id_fkey"
    FOREIGN KEY ("cart_id") REFERENCES "carts"("id")
    ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "cart_items"
    ADD CONSTRAINT "cart_items_variant_id_fkey"
    FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id")
    ON DELETE RESTRICT ON UPDATE NO ACTION;

COMMIT;
