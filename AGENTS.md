# courses/ — Course Portal

Base Path: `/courses/`.

## مسئولیت

- صفحه کارت‌ها در `/courses/`، تب مراکز، جستجو و فیلتر.
- مالک `data/centers.json`: تنها مرجع مراکز و تب‌ها.
- مصرف `registry.json` تولیدی در زمان Build به‌صورت Static در Bundle.
- در توسعه محلی بدون Orchestrator: فعلاً `data/registry.json` تولیدی؛ Fixture در Stage 1b.

## مراکز

- افزودن یا ویرایش مرکز فقط در `centers.json`؛ ترتیب تب‌ها از `order`.
- `id` فقط `[a-z0-9-]` و بعد از انتشار تغییر نمی‌کند.
- `icon` اختیاری: SVG درون‌خطی برند همان مرکز؛ کارت دوره آن را در ردیف سر نشان می‌دهد و در کد به `id` مرکز سوییچ نمی‌شود. نبودنش یعنی آیکن خطی عمومی.
- مرکز بدون دوره با `hideWhenEmpty: true` تب ندارد؛ با اولین دوره‌اش ظاهر می‌شود.
- نام مرکز در کد Hardcode نمی‌شود.

## Validation (در صورت نقض، Build شکست می‌خورد)

- `id` دوره یکتا، kebab-case و برابر مسیر عمومی.
- هر دوره حداقل یک مرکز؛ هر مقدار `centers` باید در `centers.json` باشد (پیام خطا شامل نام دوره و ID نامعتبر).
- `title` و `summary` برای `defaultLocale` پر باشد.
- `status: "draft"` در Build نهایی production وارد Registry نمی‌شود.
- حذف مرکز تا وقتی دوره‌ای به آن ارجاع دارد ممنوع.

## UI و رفتار

- ترتیب صفحه: عنوان ← جستجو ← تب‌ها ← شبکه کارت‌ها.
- تب «همه دوره‌ها» اول و پیش‌فرض؛ تعداد دوره/نتیجه روی هر تب.
- جستجو سراسری روی عنوان (fa/en)، خلاصه، Tagها و نام مراکز؛ نرمال‌سازی فارسی (ي/ی، ك/ک، اعراب، نیم‌فاصله، ارقام فارسی/عربی) و Case-insensitive انگلیسی.
- وضعیت در URL: `?center=<id>&q=<query>`؛ مقدار نامعتبر → «همه».
- کارت‌ها در نسخهٔ نهایی در HTML تولیدشده (SSG)؛ Tab/Search فقط Progressive Enhancement؛ بدون JS لیست کامل دیده شود. پروتوتایپ فعلی هنوز با JavaScript رندر می‌شود.
- کل کارت دوره یک `<a class="course">` به `/courses/<id>/` است که یک `.card` دارد؛ داخل کارت لینک تو در تو نیست.
- کارت دوره طبق §۵ راهنمای استایل: `.card` هم‌اندازه (max 480px، min 240px، radius 15px)، نوار بالا-چپ با آیکن کلاه فارغ‌التحصیلی و نام مرکز، عنوان 1.5rem سمت راست، آیکن نهادی 50px سمت چپ (از `icon` مرکز)، خط accent 2px، توضیح یک‌خطی و tagهای pill در پایین. کارت کاغذ پاستلی با تینت ملایم و حلقهٔ ۱px دارد؛ نوار نام مرکز (بالا-چپ) با top/left: 1px داخل همین حلقه می‌نشیند و سایه ندارد. رنگ‌ها از `--center` (رنگ مرکز اول در `centers.json`) می‌آیند: `--c2` برای متن/آیکن و `--accent-soft` برای سطح‌ها؛ رنگ مرکز هاردکد نمی‌شود. دورهٔ چندمرکزی فقط مرکز اول را در نوار/accent دارد.
- `tags[]` هر دوره (حداکثر سه‌تا در کارت) محتوای قابل ویرایش در `course.json` است و در جستجو هم شرکت می‌کند.
- کارت جلسه accent خودش را از متغیر محلی `--session-accent` می‌گیرد که هر دوره در stylesheet خودش تعریف می‌کند؛ از `centers.json` استنتاج یا کپی نمی‌شود. نوار بالا-راست فقط شمارهٔ جلسه را نشان می‌دهد و از رنگ مرکز استفاده نمی‌کند.
- ARIA: `tablist`/`tab`/`tabpanel`، `aria-selected`، `aria-controls`، کلیدهای جهت‌دار (در RTL معکوس)، Home/End، `aria-live="polite"` برای تعداد نتایج.
- استایل طبق `TEACHING-PORTAL-STYLE-GUIDE.md`.

## Prototype فعلی (بدون VitePress)

فایل‌ها: `index.html`، `assets/portal.css`، `assets/portal.js`، `assets/fonts/` (Vazirmatn + OFL)، `assets/favicon.png` و `assets/logo-text.png` (کپی لوگوی سایت؛ مسیر نسبی چون Base Path برابر `/courses/` است).

- Header برنددار (`.topbar` با `.brand` → `/`)؛ Favicon نسبی `./assets/favicon.png`.
- داده از `data/registry.json` (تولیدی، Commit نمی‌شود) خوانده می‌شود؛ با `python3 ../workspace-tools/build-registry.py` ساخته می‌شود.
- تب‌ها فقط از داده ساخته می‌شوند؛ نام/ID مرکز در کد نیست.
- جستجو سراسری است؛ `?center=` و `?q=` و `?lang=` در URL نگه داشته می‌شوند؛ مقدار `center` نامعتبر به «همه» برمی‌گردد.
- نرمال‌سازی فارسی: ي/ی، ك/ک، اعراب، نیم‌فاصله، ارقام فارسی/عربی، Case-insensitive انگلیسی.
- پیش‌نمایش: `python3 ../workspace-tools/serve.py` → `http://127.0.0.1:8000/courses/`.
- کارت‌ها با JavaScript رندر می‌شوند؛ Prerender/SSG بدون JS هنوز انجام نشده (Stage 1b/2).
- صفحه‌های `/courses/<id>/` اکنون Landing موقت هر مخزن دوره هستند (Stage 1a)؛ محتوای جلسه در Stage 2.

## وضعیت

Prototype Portal (تب مراکز، جستجو، کارت‌ها، دو زبان، دو تم) آماده است. Validation اجرایی، Fixture و Prerender در Stage 1b.
