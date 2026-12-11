BEGIN;

CREATE TYPE "checkout_draft_status" AS ENUM (
    'ACTIVE',
    'SUPERSEDED',
    'INVALIDATED',
    'CONSUMED'
);

-- دادهٔ معتبرشدهٔ Checkout را بدون نگه‌داری اطلاعات حساس و با انقضای صریح ثبت می‌کند.
CREATE TABLE "checkout_drafts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" UUID NOT NULL,
    "cart_id" UUID NOT NULL,
    "shipping_address_id" UUID,
    "delivery_date" DATE NOT NULL,
    "delivery_slot_id" VARCHAR(16) NOT NULL,
    "reviewed_cart_updated_at" TIMESTAMPTZ(3) NOT NULL,
    "distinct_items_count" INTEGER NOT NULL,
    "total_quantity" INTEGER NOT NULL,
    "original_items_total" BIGINT NOT NULL,
    "payable_items_total" BIGINT NOT NULL,
    "total_discount" BIGINT NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'IRR',
    "status" "checkout_draft_status" NOT NULL DEFAULT 'ACTIVE',
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkout_drafts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "checkout_drafts_delivery_slot_id_check" CHECK (
        "delivery_slot_id" IN ('slot_09_12', 'slot_12_15', 'slot_15_18', 'slot_18_21')
    ),
    CONSTRAINT "checkout_drafts_counts_check" CHECK (
        "distinct_items_count" > 0 AND "total_quantity" > 0
    ),
    CONSTRAINT "checkout_drafts_money_check" CHECK (
        "original_items_total" >= 0
        AND "payable_items_total" >= 0
        AND "total_discount" >= 0
        AND "payable_items_total" + "total_discount" = "original_items_total"
    ),
    CONSTRAINT "checkout_drafts_currency_check" CHECK ("currency" = 'IRR'),
    CONSTRAINT "checkout_drafts_expiry_check" CHECK ("expires_at" > "created_at"),
    CONSTRAINT "checkout_drafts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
    CONSTRAINT "checkout_drafts_cart_id_fkey" FOREIGN KEY ("cart_id") REFERENCES "carts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
    CONSTRAINT "checkout_drafts_shipping_address_id_fkey" FOREIGN KEY ("shipping_address_id") REFERENCES "customer_addresses"("id") ON DELETE SET NULL ON UPDATE NO ACTION
);

CREATE INDEX "checkout_drafts_customer_status_idx"
    ON "checkout_drafts"("customer_id", "status");
CREATE INDEX "checkout_drafts_delivery_capacity_idx"
    ON "checkout_drafts"("delivery_date", "delivery_slot_id", "status", "expires_at");
CREATE INDEX "checkout_drafts_cart_status_idx"
    ON "checkout_drafts"("cart_id", "status");
CREATE INDEX "checkout_drafts_address_status_idx"
    ON "checkout_drafts"("shipping_address_id", "status");

COMMIT;
