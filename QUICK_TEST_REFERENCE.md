# ⚡ Quick Reference - تشغيل الاختبارات بسرعة

## 🚀 تشغيل سريع

### الخطوة 1: شغّل السيرفر
```bash
cd /home/ayoub-dev-sf/Desktop/Howchat/server
npm run dev
```

### الخطوة 2: اختبارات البنية (من terminal آخر)
```bash
bash test-notifications-phase3.sh
```

**النتيجة المتوقعة:** ✅ 48/48 (100%)

---

## 🔗 اختبارات HTTP

**متطلبات:** السيرفر يعمل على localhost:3000

```bash
bash test-notifications-api-e2e.sh
```

**الـ Endpoints المختبرة:**
```
CREATE:  POST   /api/notifications
READ:    GET    /api/notifications
         GET    /api/notifications/:id
         GET    /api/notifications/by-type/:type
UPDATE:  PUT    /api/notifications/:id/read
DELETE:  DELETE /api/notifications/:id

ADVANCED:
         GET    /api/notifications/unread/count
         GET    /api/notifications/stats
         GET    /api/notifications/oldest-unread
         GET    /api/notifications/average-read-time
         GET    /api/notifications/search?startDate&endDate
         POST   /api/notifications/send
         PUT    /api/notifications/read-all
```

---

## 🎬 اختبارات التكامل

**السيناريوهات المختبرة:**
```
✓ Basic Workflow (Create → Read → Delete)
✓ State Management (Track read status)
✓ Advanced Queries (Stats, aggregations)
✓ Date Range Search (Last 7/30 days)
✓ Error Handling (401, 404, 400)
✓ Pagination (Page 1, 2, 3...)
✓ Filtering (By type, by read status)
```

```bash
bash test-notifications-integration.sh
```

---

## 📊 النتائج المتوقعة

```
Phase 3 Tests:         48/48 ✅
HTTP Endpoints:        30+ ✅
Integration Tests:     30+ ✅
─────────────────────────────
Total:                110+ ✅ (100%)
```

---

## 🔧 استكشاف الأخطاء

### "السيرفر غير متاح"
```bash
# تحقق
curl http://localhost:3000/health

# إذا فشل
npm run dev
```

### "اختبار HTTP فشل"
```bash
# تأكد أن السيرفر (npm run dev) يعمل أولاً
# ثم شغّل الاختبار في terminal آخر
bash test-notifications-api-e2e.sh
```

### "JWT Token فشل"
```bash
# تأكد من وجود مستخدم admin في قاعدة البيانات
# الافتراضي: username: admin, password: admin123
```

---

## 📁 الملفات

```
server/
├── test-notifications-phase3.sh          (48 اختبار)
├── test-notifications-api-e2e.sh         (30+ اختبار)
├── test-notifications-integration.sh     (30+ اختبار)
└── NOTIFICATIONS_TESTS_README.md         (توثيق)
```

---

## ✅ علامات الاستعداد

```
✅ اختبارات البنية تمرّ
✅ اختبارات HTTP تمرّ
✅ اختبارات التكامل تمرّ
✅ جميع الـ endpoints تعمل
✅ المصادقة تعمل
✅ معالجة الأخطاء تعمل
✅ الأداء مقبولة

→ جاهزة للمرحلة 4 (Firebase Integration)
```

---

## 🎯 ملخص

| الاختبار | الأمر | النتيجة |
|---------|------|--------|
| البنية | `bash test-notifications-phase3.sh` | 48/48 ✅ |
| HTTP | `bash test-notifications-api-e2e.sh` | 30+ ✅ |
| التكامل | `bash test-notifications-integration.sh` | 30+ ✅ |

**المجموع:** 110+ اختبار ✅

---

**Status:** ✅ Phase 3 Ready for Phase 4
**Date:** 2026-03-28
