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
- کارت‌ها در HTML تولیدشده (SSG)؛ Tab/Search فقط Progressive Enhancement؛ بدون JS لیست کامل دیده شود.
- کل کارت یک لینک به `/courses/<id>/`.
- ARIA: `tablist`/`tab`/`tabpanel`، `aria-selected`، `aria-controls`، کلیدهای جهت‌دار (در RTL معکوس)، Home/End، `aria-live="polite"` برای تعداد نتایج.
- استایل طبق `TEACHING-PORTAL-STYLE-GUIDE.md`.

## Prototype فعلی (بدون VitePress)

فایل‌ها: `index.html`، `assets/portal.css`، `assets/portal.js`، `assets/fonts/` (Vazirmatn + OFL)، `assets/favicon.png` و `assets/logo-text.png` (کپی لوگوی سایت؛ مسیر نسبی چون Base Path برابر `/courses/` است).

- Header برنددار (`.topbar` با `.brand` → `/`)؛ Favicon نسبی `./assets/favicon.png`.
- داده از `data/registry.json` (تولیدی، Commit نمی‌شود) خوانده می‌شود؛ با `python3 ../workspace-tools/build-registry.py` ساخته می‌شود.
- تب‌ها و Badge مراکز فقط از داده ساخته می‌شوند؛ نام/ID مرکز در کد نیست.
- جستجو سراسری است؛ `?center=` و `?q=` و `?lang=` در URL نگه داشته می‌شوند؛ مقدار `center` نامعتبر به «همه» برمی‌گردد.
- نرمال‌سازی فارسی: ي/ی، ك/ک، اعراب، نیم‌فاصله، ارقام فارسی/عربی، Case-insensitive انگلیسی.
- پیش‌نمایش: `python3 ../workspace-tools/serve.py` → `http://127.0.0.1:8000/courses/`.
- کارت‌ها با JavaScript رندر می‌شوند؛ Prerender/SSG بدون JS هنوز انجام نشده (Stage 1b/2).
- صفحه‌های `/courses/<id>/` اکنون Landing موقت هر مخزن دوره هستند (Stage 1a)؛ محتوای جلسه در Stage 2.

## وضعیت

Prototype Portal (تب مراکز، جستجو، کارت‌ها، دو زبان، دو تم) آماده است. Validation اجرایی، Fixture و Prerender در Stage 1b.
