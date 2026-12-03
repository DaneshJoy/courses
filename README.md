# courses — Course Portal

صفحهٔ فهرست دوره‌ها در `/courses/` با تب مراکز، جستجو و کارت‌های flat-paper. این مخزن تنها مالک `data/centers.json` است.

## اجرا

از ریشهٔ Workspace:

```bash
python3 workspace-tools/build-registry.py   # بعد از تغییر course.json یا centers.json
python3 workspace-tools/serve.py            # http://127.0.0.1:8000/courses/
```

`data/registry.json` از `course.json` همهٔ دوره‌ها ساخته می‌شود و Commit نمی‌شود. `serve.py` بدون این فایل، فهرست دوره‌ها را نمی‌سازد.

## تست

از ریشهٔ Workspace:

```bash
node courses/tests/portal-card-check.mjs
node courses/tests/session-card-check.mjs
```

## نکته

اجرای یک سرور استاتیک داخل همین پوشه فقط Portal را نشان می‌دهد؛ لینک کارت‌ها به `/courses/<id>/` در مخزن دوره است. برای تست کامل از `serve.py` استفاده کنید.
