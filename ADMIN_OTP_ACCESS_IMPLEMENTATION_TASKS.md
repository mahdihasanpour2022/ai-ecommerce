# برنامه اجرایی ورود OTP و مدیریت دسترسی پنل ادمین

## وضعیت و هدف

این سند برنامه اجرایی مورد تأیید مالک برای جایگزینی ورود ایمیل/نام کاربری و رمز عبور Admin با ورود شماره موبایل و OTP و افزودن روت `/access-management` است. اجرای هر مرحله باید به ترتیب شماره انجام شود و شروع مرحله بعد به کامل‌شدن پیش‌نیازهای مرحله قبلی وابسته است.

هدف نهایی:

- فقط `AdminUser` فعال و دارای نقش `SUPER_ADMIN` یا `ADMIN` بتواند OTP ادمین دریافت کند و وارد پنل شود.
- شماره‌ای که در فهرست دسترسی فعال وجود ندارد، بدون ایجاد Challenge و بدون ارسال پیامک، پاسخ `403` با پیام فارسی «دسترسی لازم برای ورود به پنل را ندارید.» دریافت کند.
- `SUPER_ADMIN` همه قابلیت‌های فعلی پنل و روت مدیریت دسترسی‌ها را ببیند و استفاده کند.
- `ADMIN` همه قابلیت‌های فعلی پنل به‌جز مدیریت دسترسی‌ها را داشته باشد.
- روت، منو و API مدیریت دسترسی‌ها فقط برای `SUPER_ADMIN` قابل مشاهده و استفاده باشد.

## تصمیم‌های قطعی این برنامه

1. شماره موبایل منبع اصلی هویت ورود Admin است و به قالب canonical برابر `+989xxxxxxxxx` ذخیره می‌شود.
2. نقش‌ها در مدل RBAC فعلی باقی می‌مانند؛ `SUPER_ADMIN` یک Role است و به Boolean تبدیل نمی‌شود.
3. Permission جدید `admin.access.manage` فقط به `SUPER_ADMIN` داده می‌شود و مبنای واقعی حفاظت API مدیریت دسترسی‌ها است.
4. Role جدید `ADMIN` به‌صورت صریح Permissionهای فعلی پنل به‌جز `admin.access.manage` را دریافت می‌کند: `admin.access`، `catalog.read`، `catalog.manage`، `inventory.update`، `product.media.manage` و `settings.price.display.unit.update`.
5. عملیات «ایجاد دسترسی» در پنل فقط کاربر با نقش `ADMIN` می‌سازد یا دسترسی قبلاً لغوشده او را فعال می‌کند؛ ایجاد یا ارتقای `SUPER_ADMIN` از UI این روت انجام نمی‌شود.
6. یک یا حداکثر دو `SUPER_ADMIN` با فرمان عملیاتی مورد اعتماد و متغیرهای محیطی ایجاد/انتقال داده می‌شوند؛ شماره‌ها هرگز در Source، Migration یا فایل مستندات Commit نمی‌شوند.
7. «حذف» در UI به معنی لغو دسترسی نرم است: `disabledAt` تنظیم، Challengeهای باز باطل و همه Sessionهای فعال همان Admin لغو می‌شوند؛ رکورد هویت حذف فیزیکی نمی‌شود.
8. ردیف‌های `SUPER_ADMIN` در جدول قابل مشاهده ولی از عملیات لغو عادی غیرفعال هستند؛ تغییر آن‌ها فقط از مسیر عملیاتی مورد اعتماد انجام می‌شود.
9. نمایش صریح `403` برای شماره غیرمجاز، تصمیم آگاهانه محصول است و برخلاف پاسخ enumeration-safe فعلی اجرا می‌شود؛ پیامک و Challenge همچنان فقط برای شماره مجاز ساخته می‌شود.
10. OTP ادمین از Challenge، Cookie، کلیدهای رمزنگاری، throttling و Sessionهای Customer مستقل می‌ماند؛ فقط منطق عمومی نرمال‌سازی موبایل و آداپتور ارسال غیروابسته به Customer قابل استخراج و استفاده مجدد است.

## معماری موجودی که باید حفظ شود

- Backend فعلی `AdminUser -> AdminUserRole -> Role -> RolePermission -> Permission` را دارد و `admin.access` شرط ورود و ادامه Session است.
- Session، Refresh rotation، CSRF، BFF هم‌مبدأ `/api/v1/**`، Proxy bootstrap و پاسخ استاندارد `ApiResponse` حفظ می‌شوند.
- Access Token فقط شناسه Admin و Session را حمل می‌کند؛ Role و Permission در هر درخواست از وضعیت جاری Backend تعیین می‌شوند.
- Admin از React Hook Form، Zod، TanStack Query، Ant Design Toast، Tailwind و Shared UIهای موجود استفاده می‌کند.
- Customer OTP پیاده‌سازی شده است، اما جداول، flow cookie، session و authority آن نباید برای Admin استفاده شوند.

## طرح روت `/access-management`

### Goal

نمایش فهرست دسترسی‌های فعال Admin، ایجاد دسترسی `ADMIN` با شماره موبایل و لغو دسترسی Admin توسط `SUPER_ADMIN`.

### Relevant existing architecture

- `apps/admin/app/(routes)/(panel)/admin-shell.tsx` ناوبری و snapshot مجوزهای کاربر جاری را در اختیار دارد.
- `apps/admin/hooks/rq_hooks/` اجرای HTTP و TanStack Query را متمرکز می‌کند.
- `apps/admin/app/components/shared/` شامل Button، Form و Modal قابل استفاده مجدد است.
- Backend از Guard و Permissionهای persisted برای مجوزدهی استفاده می‌کند.

### Affected files/modules

- Backend: Prisma schema/migrations، ماژول جدید feature-local برای مدیریت دسترسی، Guard/Permission registry و Admin authentication.
- Admin: route جدید، feature جدید `features/access-management/`، ناوبری، auth contract و login flow.
- مستندات: Admin Auth specification، Authentication، Authorization، provisioning و Swagger/OpenAPI.

### API changes

- Endpointهای OTP ادمین جایگزین قرارداد قدیمی `POST /auth/login` می‌شوند.
- Endpointهای list/create/revoke مدیریت دسترسی اضافه می‌شوند.
- snapshot فعلی Admin به‌جای `email` شامل `mobile` و `displayName` اختیاری می‌شود.

### Database changes

- هویت Admin از email/username/password به mobile منتقل می‌شود.
- Role و Permission مرجع `ADMIN` و `admin.access.manage` افزوده می‌شوند.
- persistence مستقل Challenge و throttling برای OTP ادمین افزوده می‌شود.
- Migration به‌صورت مرحله‌ای اجرا می‌شود تا قبل از ثبت موبایل Super Admin فعلی، داده موجود از بین نرود.

### Security implications

- Backend پیش از ایجاد Challenge و فراخوانی SMS provider باید active بودن Admin و داشتن `admin.access` را بررسی کند.
- UI visibility فقط برای UX است؛ API مدیریت دسترسی الزاماً `admin.access.manage` را در Backend کنترل می‌کند.
- لغو دسترسی باید در همان Transaction، Sessionهای فعال و Challengeهای باز را باطل کند.
- OTP plaintext، موبایل submitted، Cookie و Token نباید در log ثبت شوند.

### Edge cases

- شماره با ارقام فارسی/عربی یا قالب `09`، `+98` یا `0098` به یک canonical واحد تبدیل شود.
- دسترسی فعال تکراری با `409` رد شود.
- ایجاد مجدد شماره لغوشده همان هویت را re-enable کند و رکورد تکراری نسازد.
- شماره Admin لغوشده یا فاقد Role مجاز، OTP دریافت نکند.
- درخواست هم‌زمان ایجاد یک شماره با constraint یکتا و Transaction فقط یک نتیجه موفق داشته باشد.
- لغو دسترسی، Session فعلی همان کاربر را نیز در درخواست بعدی نامعتبر کند.
- خطای ارسال SMS Session نسازد و وضعیت Challenge را مطابق نتیجه provider ثبت کند.

### Testing Impact

تست خودکار لازم است، اما فقط در سطح رفتارهای یکپارچه و امنیتی زیر؛ برای هر Hook، Component یا helper تست مستقل نوشته نمی‌شود و snapshot test ایجاد نمی‌شود.

### Swagger / OpenAPI Impact

همه Endpointهای جدید و حذف/جایگزینی قرارداد login باید در Swagger ثبت شوند؛ قرارداد قدیمی email/password نباید در OpenAPI باقی بماند.

### Out of scope

- پنل عمومی ساخت Role یا ویرایش Permissionها.
- ایجاد، ارتقا یا حذف `SUPER_ADMIN` از UI.
- تغییر Customer authentication یا Customer session.
- تعویض SMS provider فعلی.
- طراحی سامانه عمومی Audit Log.
- بازطراحی سایر روت‌های Admin.
- نگه‌داشتن fallback ورود با ایمیل/رمز پس از تکمیل مهاجرت.

---

## 1. پیش‌پرواز محیط و تثبیت قرارداد اجرایی

### اجرا

1. وضعیت PostgreSQL/Docker disposable مورد تأیید پروژه، Prisma CLI و متغیرهای لازم SMS/OTP را پیش از Migration بررسی کن؛ در اولین خطای محیطی متوقف شو و طبق workflow کمک میزبان عمل کن.
2. بررسی کن Admin dev server از قبل روی `http://localhost:3001` قابل استفاده است؛ اگر نیست آن را طبق دستور پروژه اجرا و برای کل کار روشن نگه دار.
3. در شروع UI، مسیرهای `http://localhost:3001/login` و بعداً `http://localhost:3001/access-management` را برای Live Review اعلام کن.
4. تصمیم‌های همین سند را در `docs/features/admin-auth/specification.md`، `docs/security/authentication.md` و `docs/security/authorization.md` به‌عنوان قرارداد جدید اعمال کن؛ وضعیت قدیمی email/password را دیگر به‌عنوان رفتار نهایی معرفی نکن.
5. هیچ dependency جدیدی اضافه نکن؛ همه dependencyهای لازم در Admin و API موجود هستند.

### معیار پایان

- preflight دیتابیس و تنظیمات لازم قابل استفاده است.
- قرارداد Roleها، پاسخ `403` و مرز Super Admin/Admin در مستندات مبهم نیست.
- سرور Admin برای Live Review در دسترس است.

## 2. Migration مرحله اول: افزودن موبایل، Role و زیرساخت OTP ادمین

### اجرا

1. به `AdminUser` ستون `mobile` با طول مناسب canonical اضافه کن؛ در Migration اول nullable باشد تا رکورد Super Admin فعلی قبل از backfill خراب نشود، ولی unique index برای مقدارهای غیر-null داشته باشد.
2. `displayName` را برای هویت‌هایی که فقط با موبایل ایجاد می‌شوند nullable کن. ستون‌های `email`، `username` و `passwordHash` در این مرحله nullable و موقتاً موجود بمانند.
3. Role مرجع `ADMIN` و Permission مرجع `admin.access.manage` را با ID ثابت SQL-safe و Migration idempotency checks مشابه reference data موجود اضافه کن.
4. `admin.access.manage` را فقط به `SUPER_ADMIN` بده؛ Permissionهای قطعی این سند را به `ADMIN` بده و duplicate/missing grant را در Migration رد کن.
5. مدل‌های مستقل Admin OTP را اضافه کن: Challenge با ارتباط به `AdminUser`، digest کد، hash توکن flow، attempt count، expiry، resend/delivery state و terminal timestamps؛ throttle پایدار موبایل با HMAC key؛ indexهای expiry، user و active lookup.
6. foreign keyها و referential actionها را طوری تعیین کن که حذف فیزیکی Admin لازمه cleanup نباشد و Challenge تاریخی به Customer متصل نشود.
7. PostgreSQL constraint test موجود را فقط برای constraintهای جدید ضروری گسترش بده: uniqueness موبایل، reference grants و integrity اصلی Challenge.

### معیار پایان

- schema فعلی بدون از دست دادن Admin موجود قابل migrate است.
- `ADMIN` و `admin.access.manage` دقیقاً grantهای تعریف‌شده را دارند.
- جداول Admin OTP مستقل از Customer OTP هستند.

## 3. فرمان عملیاتی انتقال/ایجاد Super Adminهای موبایلی

### اجرا

1. فرمان trusted-environment جدید در `apps/api/src/administration/` و script متناظر در `apps/api/package.json` اضافه کن؛ Endpoint HTTP برای این کار نساز.
2. ورودی‌ها را از متغیرهای محیطی `ADMIN_SUPER_ADMIN_MOBILE_1` و `ADMIN_SUPER_ADMIN_MOBILE_2` (اختیاری) بگیر؛ تعداد غیر از یک یا دو، مقدار نامعتبر یا شماره تکراری را قبل از write رد کن.
3. هر شماره را با همان canonical normalizer مورد استفاده Backend به `+989xxxxxxxxx` تبدیل کن.
4. داخل یک Transaction و advisory lock ثابت:
   - وضعیت Role و Permission مرجع را تأیید کن؛
   - شماره اول را به Super Admin موجود و یکتای فاقد موبایل متصل کن یا اگر قبلاً دقیقاً همان شماره متصل است عملیات را idempotent موفق بدان؛
   - در صورت وجود شماره دوم، یک AdminUser موبایلی جدید با Role `SUPER_ADMIN` ایجاد کن؛
   - اگر وضعیت موجود مبهم، بیش از دو Super Admin یا دارای تعارض موبایل است بدون تغییر fail کن.
5. خروجی فرمان فقط شناسه امن/نتیجه عملیاتی را نشان دهد و شماره کامل، OTP یا secret را log نکند.
6. `docs/development/admin-provisioning.md` را از provisioning ایمیل/رمز به این فرمان موبایلی به‌روزرسانی کن.

### تست کافی

- یک integration test متمرکز برای provision یک شماره، provision دو شماره، اجرای تکراری idempotent و رد حالت تعارض/بیش از دو نفر.
- برای validatorها و توابع داخلی فرمان تست جداگانه اضافه نکن مگر رفتاری از integration test قابل اثبات نباشد.

### معیار پایان

- یک یا دو شماره Super Admin بدون hardcode شدن در repository در DB ثبت می‌شوند.
- فرمان عمومی Admin creation یا مسیر دورزدن Roleها ایجاد نشده است.

## 4. Backend ورود OTP ادمین

### اجرا

1. normalizer موبایل و قرارداد `OtpSender` را از وابستگی Customer جدا و به boundary مشترک Backend منتقل کن؛ persistence، Cookie و business flow دو حوزه را مشترک نکن.
2. crypto ادمین را با domain separation و secret مستقل بساز؛ OTP شش‌رقمی فقط به‌صورت keyed digest ذخیره شود، flow token فقط hash شود و plaintext آن فقط در Cookie امن HttpOnly قرار گیرد.
3. سرویس درخواست OTP را به این ترتیب اجرا کن:
   - parse و normalize موبایل؛
   - کنترل throttle موبایل/IP؛
   - lookup `AdminUser` فعال با mobile و effective permission `admin.access`؛
   - در صورت نبود eligibility، پرتاب `403 ADMIN_ACCESS_REQUIRED` با پیام مصوب، بدون Challenge و بدون فراخوانی sender؛
   - در صورت مجاز بودن، ساخت/rotate Challenge و سپس ارسال OTP از provider موجود؛
   - reconcile وضعیت delivery روی همان Challenge.
4. سرویس verify را transaction-safe پیاده کن: flow معتبر، expiry، حداکثر attempt، single-use بودن کد، active بودن Admin و `admin.access` دوباره بررسی شود؛ سپس از session issuance فعلی Admin برای Access/Refresh/CSRF استفاده شود.
5. Endpointهای نهایی زیر را در Controller/Admin authentication module و Swagger اضافه کن:
   - `POST /auth/otp/request` با body `{ mobile }`؛ موفقیت شامل `OTP_PENDING`، موبایل maskشده، `expiresAt` و `resendAvailableAt`؛ عدم دسترسی `403 ADMIN_ACCESS_REQUIRED`.
   - `POST /auth/otp/verify` با body `{ code }` و flow cookie؛ موفقیت همان Admin session cookies و CurrentAuthentication را صادر کند.
   - `GET /auth/otp/flow` برای بازیابی `MOBILE_REQUIRED` یا `OTP_PENDING` در reload صفحه login بدون افشای Challenge ID.
6. `POST /auth/login` قدیمی را پس از سوییچ frontend حذف کن؛ تا قبل از آن coexistence فقط موقت و داخل branch همین کار باشد و رفتار نهایی دو روش ورود نداشته باشد.
7. Auth snapshot را از `{ id, email, displayName }` به `{ id, mobile, displayName }` با `displayName` اختیاری تبدیل کن و تمام bootstrap/me/session paths را هماهنگ کن.
8. throttle ایمیل/رمز و Argon2 verification را بعد از حذف کامل login قدیمی از runtime خارج کن؛ throttle OTP موبایل/IP جایگزین آن است.

### تست کافی

- یک suite integration متمرکز برای چهار رفتار اصلی: شماره مجاز واقعاً sender را فراخوانی می‌کند؛ شماره نامجاز `403` می‌گیرد و sender/Challenge فراخوانی نمی‌شود؛ OTP معتبر Session می‌سازد؛ OTP نامعتبر/منقضی/مصرف‌شده Session نمی‌سازد.
- در همان suite، حداقل یک سناریوی throttle و یک سناریوی Admin لغوشده را پوشش بده.
- crypto helper، DTO و Controller را جداگانه با تست‌های تکراری نپوشان اگر integration test همان قرارداد را ثابت می‌کند.

### معیار پایان

- تنها شماره eligible OTP دریافت می‌کند.
- OTP معتبر از session/security فعلی Admin استفاده می‌کند و Customer credential تولید نمی‌کند.
- Swagger قرارداد جدید و تمام error codeهای مؤثر را نشان می‌دهد.

## 5. Backend مدیریت دسترسی‌ها

### اجرا

1. ماژول feature-local مدیریت دسترسی در Backend ایجاد کن و Permission guard آن را روی `admin.access.manage` قرار بده.
2. قراردادهای HTTP زیر را پیاده کن:
   - `GET /admin-access`: فقط دسترسی‌های فعال، شامل `id`، `mobile`، Role (`ADMIN` یا `SUPER_ADMIN`) و `createdAt`؛ مرتب‌سازی پایدار جدیدترین/قدیمی‌ترین را یک‌بار انتخاب و ثابت کن.
   - `POST /admin-access`: body فقط `{ mobile }`؛ همیشه Role `ADMIN`؛ ایجاد یا re-enable هویت قبلی؛ active duplicate برابر `409 ADMIN_ACCESS_ALREADY_EXISTS`.
   - `DELETE /admin-access/:id`: فقط هدف Role `ADMIN`؛ تنظیم `disabledAt`، invalidation Challenge باز و revoke همه Sessionهای فعال در یک Transaction.
3. سرویس ایجاد باید canonicalization، unique conflict و concurrent request را در Backend مدیریت کند؛ validation سمت Client authority نیست.
4. درخواست Admin معمولی یا هویت بدون Permission برای هر سه Endpoint باید `403 INSUFFICIENT_PERMISSION` دریافت کند.
5. هدف `SUPER_ADMIN` از DELETE با error پایدار `409 SUPER_ADMIN_OPERATION_RESTRICTED` رد شود.
6. پاسخ‌های success/error را در envelope استاندارد پروژه و با پیام فارسی امن برگردان.

### تست کافی

- یک integration suite برای: دسترسی موفق Super Admin به list/create/revoke، رد هر سه عملیات برای ADMIN، conflict شماره فعال، re-enable شماره لغوشده و قطع Session بعد از revoke.
- Controller/Repository/Guard را جداگانه تست نکن مگر یک invariant تراکنشی با integration test قابل پوشش نباشد.

### معیار پایان

- مجوز واقعی در Backend اعمال می‌شود.
- revoke بلافاصله دسترسی و Session را از کار می‌اندازد.
- هیچ API این feature امکان ساخت Super Admin ندارد.

## 6. Frontend ورود موبایل و OTP در Admin

### اجرا

1. route موجود `/login` را حفظ و محتوای آن را به flow دو مرحله‌ای موبایل و OTP تبدیل کن؛ route جدید احراز هویت نساز مگر محدودیت فنی Next.js موجود اثبات کند لازم است.
2. `auth-api`، `useAuthRQClient`، AuthProvider، reducer/types، session-contract و Proxy bootstrap را با قرارداد OTP و snapshot موبایلی هماهنگ کن؛ BFF catch-all فعلی حفظ شود.
3. فرم موبایل را با React Hook Form، Zod resolver و normalizer/regex سازگار با Backend بساز؛ label دائمی، `dir="ltr"`، خطای linked و focus اولین خطای نامعتبر حفظ شود.
4. طبق قانون فرم پروژه، دکمه submit در حالت خالی/نامعتبر هم قابل کلیک بماند تا خطای inline آشکار شود؛ فقط هنگام request/verify غیرفعال، خاکستری، دارای spinner و `aria-busy` باشد. این مورد جایگزین ایده disabled بودن تا زمان valid شدن فرم است.
5. بعد از request موفق، مرحله OTP شش‌رقمی نشان داده شود؛ پس از verify موفق از return destination امن فعلی استفاده شود.
6. `403 ADMIN_ACCESS_REQUIRED` را با Ant Design Toast و متن Backend نشان بده؛ UI نقشه پیام جداگانه یا متن انگلیسی نسازد.
7. نمایش هویت در header را از email به `displayName ?? mobile` تغییر بده و mobile را با `bdi/dir=ltr` نمایش بده.
8. تمام styling با Tailwind و Shared UI موجود، سازگار با light/dark، RTL و viewportهای 360، 768 و 1280 باشد.

### تست کافی

- تست‌های login موجود را به دو frontend integration test رفتاری تبدیل/ادغام کن: validation و انتقال mobile -> OTP؛ `403` Toast و عدم انتقال مرحله؛ verify موفق و navigation.
- برای schema، hook، reducer و تک‌تک componentها تست جدید جدا نساز مگر تست موجودی که قرارداد تغییرکرده را پوشش می‌دهد باید به‌روزرسانی شود.

### معیار پایان

- UI دیگر email/password درخواست نمی‌کند.
- خطا، pending و موفقیت برای هر دو مرحله قابل فهم و accessible است.
- reload و return destination رفتار امن موجود را خراب نمی‌کند.

## 7. Frontend روت `/access-management`

### اجرا

1. route را زیر panel layout فعلی بساز و feature را در `apps/admin/features/access-management/` با پوشه‌های `components/`، `hooks/`، `schemas/` و contract/key factory لازم نگه دار.
2. لینک «مدیریت دسترسی‌ها» را فقط وقتی `authorization.permissions` شامل `admin.access.manage` است در sidebar نمایش بده.
3. خود route در server/client boundary نیز Permission snapshot را بررسی کند؛ نبود Permission باید UI forbidden/redirect کنترل‌شده بدهد، ولی این بررسی جای Guard Backend نیست.
4. جدول responsive فهرست فعال‌ها را با شماره موبایل، Role، تاریخ ایجاد و عملیات نشان بده؛ در موبایل به card/list قابل استفاده تبدیل یا در container کنترل‌شده قرار گیرد و action گم نشود.
5. دکمه «ایجاد دسترسی» `UiModal` موجود را باز کند. فرم فقط input موبایل داشته باشد و با React Hook Form + Zod validation شود.
6. mutation ایجاد را با `useRQSender` و query key کامل feature اجرا کن؛ موفقیت: Toast فارسی، reset فرم، بستن Modal و await شدن invalidate/refetch لیست؛ خطا: Modal باز بماند و `error.message` در Toast نمایش داده شود.
7. برای لغو دسترسی ADMIN یک confirmation modal استفاده کن؛ موفقیت Toast و invalidate لیست، failure Toast و باقی‌ماندن وضعیت قابل retry.
8. ردیف `SUPER_ADMIN` عملیات لغو فعال نداشته باشد و دلیل محدودیت به‌صورت واضح و accessible نمایش داده شود.
9. loading، empty، error/retry و success table states را با Shared UI موجود پیاده کن.

### تست کافی

- یک frontend integration test برای Super Admin: render لیست، بازکردن Modal، validation قابل مشاهده، submit موفق، بسته‌شدن Modal و refetch/invalidation.
- یک frontend integration test برای ADMIN: نبود لینک مدیریت دسترسی و عدم نمایش محتوای route.
- یک سناریوی revoke موفق یا خطای create را در همان تست‌های بالا پوشش بده؛ برای هر Hook، Toast یا ردیف جدول تست جدا ننویس.

### معیار پایان

- Super Admin کل flow list/create/revoke را می‌بیند و استفاده می‌کند.
- ADMIN لینک و محتوای route را نمی‌بیند و Backend نیز درخواست مستقیم او را رد می‌کند.
- تجربه در light/dark، RTL و viewportهای هدف قابل استفاده است.

## 8. Migration نهایی و حذف کامل credential قدیمی

### اجرا

1. فقط پس از اثبات اینکه همه AdminUserهای فعال mobile دارند، Migration نهایی را اجرا کن.
2. `mobile` را required کن و ستون‌ها/constraint/indexهای `email`، `username`، `passwordHash` و مدل throttle مخصوص login رمز را حذف کن.
3. CLIهای قدیمی create/update email-password و scriptهای بلااستفاده را حذف یا با provisioning موبایلی جایگزین کن؛ هیچ مسیر runtime قدیمی باقی نماند.
4. کد Argon2/login DTO/password constants و تست‌های مخصوص رفتار حذف‌شده را حذف کن؛ تست امنیتی OTP جایگزین قرارداد قبلی باشد، نه اینکه تست‌های password بی‌دلیل نگه داشته شوند.
5. queryها و DTOهای `/auth/me`، bootstrap و session را بررسی کن تا هیچ reference به email باقی نماند.

### معیار پایان

- schema نهایی Admin فقط credential موبایلی لازم برای ورود را نگه می‌دارد.
- هیچ endpoint، UI یا OpenAPI قدیمی امکان ورود email/password را معرفی نمی‌کند.
- Migration پیش از backfill قابل اجرا نیست و با check واضح fail می‌شود، نه با حذف داده.

## 9. مستندات نهایی و OpenAPI

### اجرا

1. `docs/features/admin-auth/specification.md` را با flow نهایی OTP، errorها، زمان‌ها، roles و Acceptance Criteria واقعی هماهنگ کن.
2. `docs/security/authentication.md` را برای Challenge مستقل Admin، Cookie flow، throttling و حذف password به‌روزرسانی کن.
3. `docs/security/authorization.md` را با Role `ADMIN`، Permission `admin.access.manage` و matrix دقیق همین سند به‌روزرسانی کن.
4. `docs/development/admin-provisioning.md` را فقط با فرمان جدید و بدون شماره واقعی/secret به‌روز نگه دار.
5. Swagger تولیدشده/بررسی‌شده باید endpointهای OTP و admin-access را نشان دهد و login قدیمی را نشان ندهد.

### معیار پایان

- مستندات فقط رفتار واقعاً پیاده‌شده را بیان می‌کنند.
- هیچ شماره موبایل واقعی، OTP، API key یا secret در Git قرار نگرفته است.

## 10. اعتبارسنجی حداقلی و کافی قبل از Done

### ترتیب اعتبارسنجی

1. Prisma format/validate و Migration روی دیتابیس disposable.
2. PostgreSQL constraint test فقط برای identity/Role/Admin OTP تغییرکرده.
3. API integration testهای مشخص‌شده در مراحل 3 تا 5، نه کل suite مخزن.
4. API typecheck، lint و Swagger/OpenAPI check در scope API چون قرارداد HTTP و persistence تغییر کرده است.
5. Admin frontend integration testهای مشخص‌شده در مراحل 6 و 7، نه تست جدا برای هر Hook/Component.
6. Admin typecheck و lint و build چون auth contract و route جدید تغییر کرده‌اند.
7. یک E2E بحرانی Admin با system Chrome: Super Admin درخواست OTP، verify، ورود و دسترسی به `/access-management`؛ و یک بررسی منفی که ADMIN لینک route را نمی‌بیند. سناریوهای مشابه را به تست‌های متعدد خرد نکن.
8. Live visual review در 360px، 768px و 1280px برای `/login` و `/access-management` در هر دو theme.

### Definition of Done

- شماره نامجاز `403 ADMIN_ACCESS_REQUIRED` می‌گیرد و هیچ Challenge/SMS ساخته نمی‌شود.
- ADMIN و SUPER_ADMIN با OTP معتبر وارد می‌شوند.
- فقط SUPER_ADMIN دارای `admin.access.manage` است و route/API مدیریت دسترسی را استفاده می‌کند.
- create/re-enable/revoke دسترسی رفتار transaction-safe و پیام فارسی درست دارد.
- revoke همه Sessionها و Challengeهای باز هدف را بی‌اثر می‌کند.
- قرارداد email/password از runtime، schema نهایی، UI، Swagger و مستندات حذف شده است.
- فقط تست‌های ریسک‌محور این سند اضافه/به‌روزرسانی شده‌اند و همه gateهای مرتبط واقعاً پاس شده‌اند.

