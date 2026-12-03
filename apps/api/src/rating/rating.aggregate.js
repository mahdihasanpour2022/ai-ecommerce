import { Prisma } from '../generated/prisma/client.js';
// امتیازهای یک صفحه محصول را با یک query گروهی و دقت یک رقم اعشار محاسبه می‌کند.
export async function productRatingAggregates(client, productIds) {
    if (productIds.length === 0)
        return new Map();
    const rows = await client.$queryRaw `
    SELECT
      product_id::text AS "productId",
      ROUND(AVG(score), 1)::double precision AS "rateScore",
      COUNT(*)::integer AS "rateCount"
    FROM product_ratings
    WHERE product_id = ANY(ARRAY[${Prisma.join(productIds)}]::uuid[])
    GROUP BY product_id
  `;
    return new Map(rows.map(({ productId, ...rate }) => [productId, rate]));
}
// امتیاز یک محصول را مستقیم از ردیف‌های پایدار می‌سازد و حالت بدون امتیاز را صفر برمی‌گرداند.
export async function productRatingAggregate(client, productId) {
    const [rate] = await client.$queryRaw `
    SELECT
      COALESCE(ROUND(AVG(score), 1), 0)::double precision AS "rateScore",
      COUNT(*)::integer AS "rateCount"
    FROM product_ratings
    WHERE product_id = ${productId}::uuid
  `;
    if (rate === undefined)
        throw new Error('Product rating aggregate is unavailable.');
    return rate;
}
