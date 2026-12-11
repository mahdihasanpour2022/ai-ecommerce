# Mobile Super Admin Provisioning

API Workspace یک فرمان trusted-environment برای انتقال Super Admin موجود به هویت موبایلی و، در صورت نیاز، ایجاد Super Admin دوم دارد. این فرمان endpoint HTTP، seed، مسیر عمومی ساخت Admin یا روش دورزدن Roleها نیست.

## Safety boundary

- فرمان را فقط در محیط اداری مورد اعتماد، روی database شناسایی‌شده و پس از اعمال migrationهای بازبینی‌شده اجرا کنید.
- فرمان argument نمی‌پذیرد. شماره‌ها را در argv، فایل tracked/ignored، shell history، log یا مستندات قرار ندهید.
- متغیرها را با secret mechanism تأییدشده یا wrapper امن محیط تزریق کنید. فرمان آن‌ها را پس از capture از environment خود حذف می‌کند و شمارهٔ کامل را نمی‌نویسد.

## Prerequisites

از ریشهٔ repository، database مقصد را تأیید، migrationها را با workflow مجاز اعمال، و generated/compiled output را پیش از تزریق متغیرها آماده کنید:

```text
yarn db:verify
yarn workspace @e-commerce/api prisma:generate
yarn workspace @e-commerce/api build
```

## Input contract

| Variable                       | Rules                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| `DATABASE_URL`                 | PostgreSQL URL الزامی برای database مقصد تأییدشده.                       |
| `ADMIN_SUPER_ADMIN_MOBILE_1`   | الزامی؛ موبایل ایرانی در قالب local، `0098` یا canonical `+989xxxxxxxxx`. |
| `ADMIN_SUPER_ADMIN_MOBILE_2`   | اختیاری؛ باید پس از normalization با شمارهٔ اول متفاوت باشد.             |

پس از تزریق امن متغیرها اجرا کنید:

```text
yarn workspace @e-commerce/api admin:provision-super-admins
```

خروجی موفق فقط تعداد هویت‌های نهایی و تعداد رکوردهای ساخته/به‌روزشده را نشان می‌دهد. ورودی نامعتبر، دادهٔ مرجع نامعتبر، وضعیت مبهم، تعارض موبایل یا خطای database با پیام ثابت و بدون افشای موبایل fail می‌شود.

## Database behavior

در یک transaction، فرمان advisory lock ثابت می‌گیرد، Role و Permissionهای ضروری `SUPER_ADMIN` را بررسی می‌کند، موبایل اول را به Super Admin یکتای موجود و فاقد موبایل متصل می‌کند و در صورت وجود موبایل دوم، یک `AdminUser` موبایلی با Role یکسان می‌سازد. اجرای تکراری در وضعیت دقیقاً یکسان idempotent است؛ وضعیت مبهم، موبایل متعارض یا بیش از دو Super Admin بدون تغییر rollback می‌شود.
