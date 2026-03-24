# 🚀 Howchat API - دليل الاختبار والاستخدام

دليل شامل لاختبار API لنظام إدارة المحل الشامل - Howchat

---

## 📁 الملفات المرفقة

### 1️⃣ **API_ENDPOINTS.md**
- توثيق كامل لجميع الـ endpoints المتاحة
- أمثلة cURL لكل endpoint
- نماذج JSON للـ request و response
- شرح مفصل لكل عملية

### 2️⃣ **Howchat_API.postman_collection.json**
- مجموعة Postman جاهزة للاستخدام
- تحتوي على جميع الـ endpoints
- متغيرات مرنة (base_url, access_token, etc.)

### 3️⃣ **API_TESTER.html**
- أداة اختبار تفاعلية في المتصفح
- واجهة سهلة الاستخدام بالعربية
- اختبار جميع الـ endpoints مباشرة

---

## 🔧 طرق الاختبار

### الطريقة 1️⃣: استخدام Postman

#### التثبيت والاستيراد:
1. قم بتحميل **Postman** من: https://www.postman.com/download/
2. افتح Postman
3. **File** → **Import**
4. اختر ملف `Howchat_API.postman_collection.json`
5. سيتم استيراد جميع الـ endpoints تلقائياً

#### الاستخدام:
1. غيّر قيمة متغير `base_url` إلى `http://localhost:3000`
2. اختبر endpoint المرة الأولى **Login**
3. سيتم حفظ `access_token` و `refresh_token` تلقائياً
4. استخدم باقي الـ endpoints مع الـ token الخاص بك

---

### الطريقة 2️⃣: استخدام أداة الاختبار الويب

#### الفتح:
1. افتح ملف `API_TESTER.html` في متصفحك (Chrome, Firefox, Safari, etc.)
2. أو استخدم هذا الأمر:
   ```bash
   open API_TESTER.html
   # أو في Linux
   xdg-open API_TESTER.html
   ```

#### الاستخدام:
1. أدخل **Base URL**: `http://localhost:3000`
2. أدخل **Username**: `admin`
3. أدخل **Password**: `Password123`
4. اضغط **تسجيل الدخول**
5. سيتم حفظ التوكن تلقائياً
6. استخدم التبويبات لاختبار الـ endpoints

---

### الطريقة 3️⃣: سطر الأوامر (cURL)

#### تسجيل الدخول:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Password123"
  }'
```

#### استخدام التوكن:
```bash
# احفظ التوكن في متغير
ACCESS_TOKEN="your-token-here"

# استخدمه في الطلبات
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

#### إنشاء مستخدم جديد:
```bash
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_worker",
    "password": "Password123",
    "fullName": "جون محمد",
    "email": "john@example.com",
    "role": "WORKER"
  }'
```

---

## 📊 البيانات الأساسية للاختبار

### بيانات تسجيل الدخول الافتراضية:
```
Username: admin
Password: Password123
```

### الأدوار المتاحة:
| الدور | الوصف |
|------|--------|
| ADMIN | مدير النظام - صلاحيات كاملة |
| WORKER | موظف - صلاحيات محدودة |
| DELIVERY_SUPERVISOR | مشرف التوصيل - صلاحيات توصيل |

### الحالات المتاحة:
- **ACTIVE** - نشط
- **INACTIVE** - غير نشط
- **SUSPENDED** - معلق

### الميزات المتاحة:
- `INSTANT_SALE` - البيع الفوري
- `INVENTORY` - المخزون
- `CUSTOMERS` - العملاء
- `REPORTS` - التقارير
- `EMPLOYEES` - الموظفين
- `TASKS` - المهام
- `SETTINGS` - الإعدادات
- `DELIVERY` - التوصيل
- `PRODUCTS` - المنتجات
- `DEBTS` - الديون

---

## 🔑 إدارة التوكنات

### فترات الصلاحية:
- **Access Token**: 15 دقيقة
- **Refresh Token**: 7 أيام

### تجديد التوكن:
```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "your-refresh-token-here"
  }'
```

---

## ⚠️ رموز الأخطاء

| رمز | المعنى | الحل |
|-----|--------|------|
| 400 | Bad Request | تحقق من صيغة البيانات |
| 401 | Unauthorized | أعد تسجيل الدخول - انتهت صلاحية التوكن |
| 403 | Forbidden | ليس لديك صلاحيات (يجب أن تكون admin) |
| 404 | Not Found | المورد غير موجود |
| 409 | Conflict | اسم المستخدم موجود بالفعل |
| 422 | Unprocessable Entity | خطأ في التحقق من البيانات |
| 429 | Too Many Requests | تم تجاوز حد الطلبات |

---

## 📝 أمثلة عملية

### مثال 1: دورة عمل كاملة

```bash
# 1. تسجيل الدخول
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Password123"
  }')

# 2. استخراج التوكن من الرد
ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.tokens.accessToken')

# 3. الحصول على بيانات المستخدم
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# 4. تسجيل الخروج
curl -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

### مثال 2: إنشاء موظف مع صلاحيات

```bash
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "ahmad_2024",
    "password": "Ahmad@2024Strong",
    "email": "ahmad@howchat.com",
    "phone": "+966501234567",
    "fullName": "أحمد محمد علي",
    "role": "WORKER",
    "monthlySalary": 3000,
    "salaryPayDay": 25,
    "hireDate": "2024-03-24",
    "permissions": [
      {
        "feature": "INSTANT_SALE",
        "canView": true,
        "canCreate": true,
        "canEdit": true,
        "canDelete": false
      },
      {
        "feature": "INVENTORY",
        "canView": true,
        "canCreate": true,
        "canEdit": false,
        "canDelete": false
      },
      {
        "feature": "CUSTOMERS",
        "canView": true,
        "canCreate": false,
        "canEdit": false,
        "canDelete": false
      }
    ]
  }'
```

### مثال 3: تحديث صلاحيات المستخدم

```bash
USER_ID="uuid-of-user-here"

curl -X PUT http://localhost:3000/users/$USER_ID/permissions \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "permissions": [
      {
        "feature": "INSTANT_SALE",
        "canView": true,
        "canCreate": true,
        "canEdit": true,
        "canDelete": true
      },
      {
        "feature": "INVENTORY",
        "canView": true,
        "canCreate": true,
        "canEdit": true,
        "canDelete": true
      },
      {
        "feature": "REPORTS",
        "canView": true,
        "canCreate": false,
        "canEdit": false,
        "canDelete": false
      }
    ]
  }'
```

---

## 🔍 تصحيح الأخطاء

### المشكلة: "Database connection failed"
**الحل:**
```bash
# تأكد من تشغيل PostgreSQL
sudo systemctl status postgresql

# تحقق من قاعدة البيانات
psql -U postgres -d howchat -c "SELECT 1"
```

### المشكلة: "CORS error"
**الحل:**
- تأكد أن الـ base URL صحيح
- تحقق من CORS configuration في `.env`:
  ```
  CORS_ORIGIN=http://localhost:5173
  ```

### المشكلة: "Authentication failed"
**الحل:**
- أعد تسجيل الدخول
- استخدم username و password صحيحة
- تأكد من صلاحية الـ token

---

## 🎯 نصائح مهمة

1. **احفظ Access Token**: استخدمه في جميع الطلبات المحمية
2. **جدّد التوكن**: قبل انتهاء صلاحيته (15 دقيقة)
3. **استخدم HTTPS**: في الإنتاج (بدلاً من HTTP)
4. **حماية الـ Tokens**: لا تشاركها مع أحد
5. **تسجيل الخروج**: عند الانتهاء من الجلسة

---

## 📚 موارد إضافية

- **التوثيق**: اطلع على `API_ENDPOINTS.md`
- **تقرير الخطأ**: إذا واجهت أي مشاكل، احفظ الـ response
- **معايير التحقق**:
  - كلمة المرور: 8+ أحرف، حرف كبير، صغير، رقم
  - اسم المستخدم: 3-50 حرف
  - البريد: صيغة بريد صحيحة

---

## 📞 الدعم

إذا واجهت أي مشاكل:
1. تحقق من تشغيل السيرفر: `npm run dev`
2. تأكد من البيانات المدخلة
3. راجع رسائل الخطأ بعناية
4. جرب مع أداة الاختبار في Postman

---

**تم إنشاؤه:** 2024-03-24
**الإصدار:** 1.0.0
