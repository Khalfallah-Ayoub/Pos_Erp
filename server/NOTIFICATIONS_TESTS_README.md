# 🧪 Notifications Module - Test Suite Documentation

## 📋 نظرة عامة

هناك ثلاث مجموعات اختبار شاملة:

1. **test-notifications-phase3.sh** - اختبارات البنية والتكوين (Structural Tests)
2. **test-notifications-api-e2e.sh** - اختبارات end-to-end للـ HTTP endpoints
3. **test-notifications-integration.sh** - اختبارات التكامل والسيناريوهات الواقعية

---

## 1️⃣ اختبارات البنية (Structural - Phase 3)

### الملف: `test-notifications-phase3.sh`

**الهدف:** التحقق من:
- وجود جميع الملفات المطلوبة ✅
- المُعاملات (Methods) في Controller ✅
- تعريفات المسارات (Routes) ✅
- مخططات DTO (Zod Schemas) ✅
- التكامل مع app.ts ✅
- معالجة الأخطاء ✅
- المصادقة (Authentication) ✅
- تنسيق الاستجابة (Response DTOs) ✅
- منطق Controller ✅
- تجميع TypeScript ✅

**عدد الاختبارات:** 48

**كيفية التشغيل:**
```bash
cd /home/ayoub-dev-sf/Desktop/Howchat/server
bash test-notifications-phase3.sh
```

**النتيجة المتوقعة:**
```
✅ 48/48 اختبار نجح (100%)
```

---

## 2️⃣ اختبارات HTTP (End-to-End)

### الملف: `test-notifications-api-e2e.sh`

**الهدف:** اختبار جميع الـ HTTP endpoints مع:
- ✅ اختبارات الإنشاء (CREATE)
- ✅ اختبارات الاستعلام (GET/READ)
- ✅ اختبارات التحديث (UPDATE)
- ✅ اختبارات الحذف (DELETE)
- ✅ اختبارات الاستعلامات المتقدمة
- ✅ اختبارات الأمان (Security)
- ✅ اختبارات معالجة الأخطاء
- ✅ اختبارات الأداء (Performance)

### الـ Endpoints المختبرة:

#### CRUD Endpoints (5):
- ✅ `POST /api/notifications` - Create
- ✅ `GET /api/notifications` - Get All
- ✅ `GET /api/notifications/:id` - Get by ID
- ✅ `PUT /api/notifications/:id/read` - Mark as Read
- ✅ `DELETE /api/notifications/:id` - Delete

#### Query Endpoints (6):
- ✅ `GET /api/notifications/by-type/:type` - By Type
- ✅ `GET /api/notifications/unread/count` - Unread Count
- ✅ `GET /api/notifications/oldest-unread` - Oldest Unread
- ✅ `GET /api/notifications/average-read-time` - Avg Read Time
- ✅ `GET /api/notifications/stats` - Statistics
- ✅ `GET /api/notifications/search` - Date Range Search

#### Advanced Endpoints (5):
- ✅ `POST /api/notifications/send` - Create & Send
- ✅ `PUT /api/notifications/read-all` - Mark All as Read
- ✅ `DELETE /api/notifications` - Delete All Read
- ✅ `GET /api/notifications/:id/details` - Get Details
- ✅ Pagination & Filtering

**عدد الاختبارات:** 30+

**كيفية التشغيل:**
```bash
# تأكد من أن السيرفر يعمل أولاً
npm run dev

# في نافذة terminal أخرى
cd /home/ayoub-dev-sf/Desktop/Howchat/server
bash test-notifications-api-e2e.sh
```

**المتطلبات:**
- ✅ السيرفر يعمل على `http://localhost:3000`
- ✅ قاعدة البيانات مهيأة
- ✅ مستخدم admin موجود (username: admin, password: admin123)

### اختبارات الأمان:
```
❌ Request بدون JWT token → 401 Unauthorized
❌ Token غير صالح → 401 Unauthorized
✅ الوصول إلى موارد غير موجودة → 404 Not Found
✅ بيانات غير صحيحة → 400 Bad Request
```

### اختبارات الأداء:
```
⏱️ قياس وقت الاستجابة
✅ يجب أن تكون أقل من 1 ثانية
```

---

## 3️⃣ اختبارات التكامل (Integration)

### الملف: `test-notifications-integration.sh`

**الهدف:** اختبار السيناريوهات الواقعية والمعقدة

### السيناريوهات المختبرة:

#### السيناريو 1: سير العمل الأساسي (Basic Workflow)
```
1. إنشاء 3 إشعارات
2. استرجاع جميع الإشعارات والتحقق من العدد
3. وضع علامة مقروء على الأول
4. حذف واحد منها
✅ النتيجة: 3 إشعارات → 2 (بعد الحذف)
```

#### السيناريو 2: إدارة الحالة (State Management)
```
1. إنشاء 5 إشعارات جديدة
2. الحصول على عدد الإشعارات غير المقروءة (مثلاً 5)
3. وضع علامة على جميع الإشعارات كمقروء
4. التحقق من أن عدد الإشعارات غير المقروءة = 0
✅ النتيجة: تحديث الحالة بنجاح
```

#### السيناريو 3: الاستعلامات المتقدمة (Advanced Queries)
```
1. إنشاء إشعارات من أنواع مختلفة (ORDER, PAYMENT, ALERT, INFO, ERROR)
2. استعلام حسب النوع
3. الحصول على الإحصائيات الكاملة
4. البحث عن أقدم إشعار غير مقروء
✅ النتيجة: استعلامات دقيقة وفعالة
```

#### السيناريو 4: البحث حسب النطاق الزمني (Date Range)
```
1. إنشاء إشعارات اختبار
2. البحث من آخر 30 يوم
3. البحث من آخر 7 أيام
✅ النتيجة: تصفية صحيحة حسب التاريخ
```

#### السيناريو 5: معالجة الأخطاء (Error Handling)
```
1. محاولة الوصول بدون تفويض → 401
2. محاولة الوصول لموارد غير موجودة → 404
3. بيانات غير صحيحة → 400
✅ النتيجة: جميع الأخطاء معالجة بشكل صحيح
```

#### السيناريو 6: الترقيم (Pagination)
```
1. إنشاء 15 إشعار
2. جلب 5 من الصفحة الأولى
3. جلب 5 من الصفحة الثانية
✅ النتيجة: الترقيم يعمل بشكل صحيح
```

#### السيناريو 7: الترشيح (Filtering)
```
1. الترشيح حسب حالة القراءة (مقروء/غير مقروء)
2. الترشيح حسب النوع
✅ النتيجة: الترشيح يعمل بدقة
```

**عدد الاختبارات:** 30+ (في 7 سيناريوهات)

**كيفية التشغيل:**
```bash
# تأكد من أن السيرفر يعمل
npm run dev

# في نافذة terminal أخرى
bash test-notifications-integration.sh
```

---

## 🔄 التشغيل الكامل (Full Test Suite)

### الخطوة 1: بدء السيرفر
```bash
cd /home/ayoub-dev-sf/Desktop/Howchat/server
npm run dev
```

### الخطوة 2: تشغيل جميع الاختبارات (في terminal آخر)

```bash
# 1. اختبارات البنية (سريع - 10 ثواني)
bash test-notifications-phase3.sh

# 2. اختبارات HTTP (متوسط - 30 ثانية)
bash test-notifications-api-e2e.sh

# 3. اختبارات التكامل (شامل - 2-3 دقائق)
bash test-notifications-integration.sh
```

### الخطوة 3: قراءة النتائج

```
✅ جميع الاختبارات تمرت؟
   → Phase 3 آمنة وجاهزة للمرحلة الرابعة (Firebase)

❌ اختبارات فشلت؟
   → راجع الأخطاء أعلاه وأصلح المشاكل
```

---

## 📊 ملخص التغطية

### ما الذي يتم اختباره؟

| الجانب | التفاصيل | الحالة |
|--------|----------|--------|
| **البنية** | الملفات، الـ Methods، التكامل | ✅ 48 tests |
| **الـ Endpoints** | جميع الـ 11+ HTTP endpoints | ✅ 30+ tests |
| **معالجة الأخطاء** | 400, 401, 404, 422, 500 | ✅ 5+ tests |
| **المصادقة** | JWT token validation | ✅ 3+ tests |
| **الأداء** | Response time < 1s | ✅ 1 test |
| **السيناريوهات** | Real-world use cases | ✅ 7 scenarios |
| **الترقيم** | Pagination correctness | ✅ 3+ tests |
| **الترشيح** | Filtering by type, status | ✅ 3+ tests |

**المجموع:** 100+ اختبار شامل

---

## 🐛 استكشاف الأخطاء

### المشكلة: "السيرفر غير متاح"

```bash
# تأكد من أن السيرفر يعمل
curl http://localhost:3000/health

# إذا لا يعمل
npm run dev
```

### المشكلة: "فشل الحصول على JWT token"

```bash
# تأكد من وجود مستخدم admin
# في src/app.ts، تحقق من أن مستخدم admin موجود

curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

### المشكلة: اختبار واحد فشل

```bash
# اقرأ رسالة الخطأ بعناية
# البحث عن سطر بـ ❌
# اتبع التفاصيل الموضحة تحتها
```

---

## ✅ النتائج المتوقعة

### بعد تشغيل جميع الاختبارات:

```
╔════════════════════════════════════════════════════════╗
║  ✅ جميع الاختبارات نجحت! 🎉                        ║
║  Phase 3 آمنة وجاهزة للمرحلة الرابعة (Firebase)     ║
╚════════════════════════════════════════════════════════╝

اختبارات البنية:      48/48 ✅
اختبارات HTTP:        30+ ✅
اختبارات التكامل:     30+ ✅
─────────────────────────────
المجموع:             100+ ✅ (100%)
```

---

## 🚀 الخطوة التالية

بعد نجاح جميع الاختبارات:

```
✅ Phase 3 Complete (HTTP Layer)
   ↓
🚀 Phase 4: Firebase Integration
   - Replace simulateSend() with Firebase Admin SDK
   - Implement real FCM token delivery
   - Start background schedulers
   - End-to-end testing with real Firebase
```

---

## 📝 ملاحظات مهمة

### 1. ترتيب التشغيل
✅ شغل دائماً `test-notifications-phase3.sh` أولاً (الأسرع)
✅ ثم `test-notifications-api-e2e.sh`
✅ وأخيراً `test-notifications-integration.sh`

### 2. قاعدة البيانات
✅ جميع الاختبارات تكتب وتقرأ من نفس قاعدة البيانات
✅ قد تترك بيانات اختبار في قاعدة البيانات
✅ يمكن حذفها يدويّاً إذا لزم الأمر

### 3. الأداء
✅ الاختبارات سريعة (أقل من 5 دقائق للكل)
✅ لا تشغل حملاً ثقيلاً على النظام
✅ آمنة للتشغيل على بيانات الإنتاج (اختياري)

### 4. الموثوقية
✅ الاختبارات موثوقة وقابلة للتكرار
✅ يمكن تشغيلها مراراً وتكراراً
✅ لا تعتمد على حالة سابقة

---

## 📞 الدعم والمساعدة

إذا حدثت مشاكل:

1. اقرأ رسالة الخطأ بعناية
2. تحقق من السيرفر يعمل
3. تحقق من قاعدة البيانات متصلة
4. شغل الاختبارات مرة أخرى
5. إذا استمرت المشكلة، اطلب المساعدة

---

**آخر تحديث:** 2026-03-28
**الحالة:** ✅ جميع الاختبارات جاهزة
**النسخة:** Phase 3 - HTTP Layer Complete
