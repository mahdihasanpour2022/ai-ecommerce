BEGIN;

-- هر امتیاز را با مالکیت مشتری و محصول، به‌صورت یکتا و قابل تجمیع نگه می‌دارد.
CREATE TABLE "product_ratings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "score" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "product_ratings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "product_ratings_score_check" CHECK ("score" BETWEEN 1 AND 5),
    CONSTRAINT "product_ratings_customer_id_product_id_key" UNIQUE ("customer_id", "product_id")
);

CREATE INDEX "product_ratings_product_id_idx"
    ON "product_ratings"("product_id");

-- با حذف مالک، دادهٔ وابسته نیز حذف می‌شود و هیچ امتیاز یتیمی باقی نمی‌ماند.
ALTER TABLE "product_ratings"
    ADD CONSTRAINT "product_ratings_customer_id_fkey"
    FOREIGN KEY ("customer_id") REFERENCES "customers"("id")
    ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "product_ratings"
    ADD CONSTRAINT "product_ratings_product_id_fkey"
    FOREIGN KEY ("product_id") REFERENCES "products"("id")
    ON DELETE CASCADE ON UPDATE NO ACTION;

COMMIT;
