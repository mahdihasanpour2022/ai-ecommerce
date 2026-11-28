BEGIN;

-- هر دیدگاه را با مالکیت مشتری و محصول، متن محدود و امکان ویرایش بعدی نگه می‌دارد.
CREATE TABLE "product_reviews" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "text" VARCHAR(200) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "product_reviews_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "product_reviews_text_length_check" CHECK (char_length("text") BETWEEN 1 AND 200),
    CONSTRAINT "product_reviews_customer_id_product_id_key" UNIQUE ("customer_id", "product_id")
);

-- خواندن دیدگاه‌های هر محصول را با ترتیب پایدار زمانی پشتیبانی می‌کند.
CREATE INDEX "product_reviews_product_created_id_idx"
    ON "product_reviews"("product_id", "created_at" DESC, "id" DESC);

-- حذف مالک اصلی، داده وابسته را پاک می‌کند تا دیدگاه یتیم باقی نماند.
ALTER TABLE "product_reviews"
    ADD CONSTRAINT "product_reviews_customer_id_fkey"
    FOREIGN KEY ("customer_id") REFERENCES "customers"("id")
    ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "product_reviews"
    ADD CONSTRAINT "product_reviews_product_id_fkey"
    FOREIGN KEY ("product_id") REFERENCES "products"("id")
    ON DELETE CASCADE ON UPDATE NO ACTION;

COMMIT;
