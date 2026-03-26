# 📋 Audit Logging - دليل الاستخدام السريع

## ✨ المميزات

✅ تسجيل تلقائي لجميع العمليات (CREATE, UPDATE, DELETE)
✅ فصل نشاطك الشخصي عن السجل العام
✅ معلومات دقيقة: من؟ متى؟ عمل إيش؟
✅ pagination سهل الاستخدام
✅ أمان عالي (جميع الطلبات تحتاج ترخيص)

---

## 🔍 هل يتم تسجيل العملية؟

**يتم التسجيل**:
```
POST   /api/customers              ✅ CREATE
PUT    /api/customers/:id          ✅ UPDATE
DELETE /api/customers/:id          ✅ DELETE
PATCH  /api/sales/:id              ✅ UPDATE
```

**لا يتم التسجيل** (للأداء):
```
GET    /api/customers              ❌ قراءة فقط
GET    /api/audit-logs             ❌ قراءة السجل
```

---

## 📊 الـ Endpoints

### 1. الحصول على السجل الكامل

**Endpoint**: `GET /api/audit-logs`

**المعاملات**:
```bash
?limit=10       # عدد النتائج (افتراضي: 100)
?offset=0       # البداية من (افتراضي: 0)
?action=CREATE  # فلترة حسب النوع
?userId=abc     # فلترة حسب المستخدم
```

**مثال**:
```bash
curl -X GET "http://localhost:3000/api/audit-logs?limit=5&offset=0" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**الاستجابة**:
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "uuid...",
        "userId": "7a2945a7...",
        "action": "CREATE",
        "entityType": null,
        "entityId": null,
        "details": null,
        "createdAt": "2026-03-26T21:36:44.852Z"
      }
    ],
    "pagination": {
      "total": 42,
      "limit": 5,
      "offset": 0
    }
  },
  "message": "تم جلب السجل"
}
```

---

### 2. النشاط الشخصي

**Endpoint**: `GET /api/audit-logs/my-activity`

**يظهر**: جميع العمليات التي قمت بها أنت فقط

**مثال**:
```bash
curl -X GET "http://localhost:3000/api/audit-logs/my-activity?limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**الاستجابة**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid...",
      "userId": "YOUR_ID",
      "action": "DELETE",
      "createdAt": "2026-03-26T21:36:44.852Z"
    },
    {
      "id": "uuid...",
      "userId": "YOUR_ID",
      "action": "UPDATE",
      "createdAt": "2026-03-26T21:36:43.000Z"
    }
  ]
}
```

---

## 🗺️ الحقول المسجلة

| الحقل | المعنى | مثال |
|------|------|-----|
| `id` | معرف السجل | `6e81d2a1-86de-472a...` |
| `userId` | من قام بالعملية | `7a2945a7-b570-4d94...` |
| `action` | نوع العملية | `CREATE`, `UPDATE`, `DELETE` |
| `entityType` | نوع البيانات | `CUSTOMER`, `SALE` |
| `entityId` | معرف البيانات | `115b5a1d-645b-4217...` |
| `details` | معلومات إضافية | `{"error": "..."}` |
| `createdAt` | الوقت | `2026-03-26T21:36:44.852Z` |

---

## 🔐 الحماية والتفويض

**جميع endpoints تحتاج ترخيص**:
```bash
# ❌ بدون token
curl http://localhost:3000/api/audit-logs
# 401 Unauthorized

# ✅ مع token صحيح
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/audit-logs
# 200 OK
```

---

## 💡 أمثلة عملية

### مثال 1: عرض آخر 10 عمليات
```bash
curl -X GET "http://localhost:3000/api/audit-logs?limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.data'
```

### مثال 2: عرض نشاطي الشخصي
```bash
curl -X GET "http://localhost:3000/api/audit-logs/my-activity" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'
```

### مثال 3: عرض عدد العمليات الكلي
```bash
curl -X GET "http://localhost:3000/api/audit-logs?limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.pagination.total'
```

### مثال 4: عرض آخر عملية CREATE
```bash
curl -X GET "http://localhost:3000/api/audit-logs?action=CREATE&limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.data[0]'
```

---

## 📈 حالات الاستخدام

### للإدارة:
❓ من قام بحذف هذا العميل؟
✓ `GET /api/audit-logs?action=DELETE`

### للتدقيق:
❓ كم عملية تمت اليوم؟
✓ `GET /api/audit-logs?limit=1000`

### للمراقبة:
❓ ماذا فعلت اليوم؟
✓ `GET /api/audit-logs/my-activity`

### للأمان:
❓ هل حدثت عمليات غير معروفة؟
✓ فحص السجل دورياً

---

## ⚙️ التكامل مع الرموز

### في TypeScript:
```typescript
// تسجيل عملية يدوياً (اختياري)
await auditService.log({
  userId: user.id,
  action: 'CUSTOM_ACTION',
  entityType: 'TRANSACTION',
  entityId: transaction.id,
  details: { amount: 50 }
});
```

### في Express Middleware:
```typescript
// يتم التسجيل تلقائياً لـ POST, PUT, DELETE, PATCH
app.use(createAuditMiddleware(auditService));
```

---

## 🐛 استكشاف الأخطاء

**المشكلة**: لا تظهر عمليات في السجل
**الحل**:
- تأكد أنك استخدمت POST/PUT/DELETE
- تأكد من وجود token صالح
- افحص سجلات الـ console

**المشكلة**: 401 Unauthorized
**الحل**:
- استخدم `Authorization: Bearer TOKEN`
- تأكد من صحة التوكن

---

## 📚 المراجع

| الملف | الوصف |
|------|------|
| `AuditService.ts` | الـ service الرئيسي |
| `AuditController.ts` | معالجات الـ HTTP |
| `auditMiddleware.ts` | التسجيل التلقائي |
| `test-audit-logging.sh` | الاختبارات الشاملة |

---

## 🎯 ملخص

```
الـ Audit Logging:
├─ تسجيل تلقائي ✅
├─ بدون تأثير على الأداء ✅
├─ أمان عالي ✅
├─ سهل الاستخدام ✅
└─ جاهز للإنتاج ✅
```

---

**آخر تحديث**: 26/03/2026
**الحالة**: ✅ Operational
