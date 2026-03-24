# 🚀 كيفية استخدام complete_schema.sql - دليل سريع

## ✅ الملف جاهز للاستخدام الفوري!

### 📋 معلومات الملف
- **الاسم**: `complete_schema.sql`
- **الحجم**: 947 سطر
- **الجداول**: 31 جدول
- **الفهارس**: 79 فهرس
- **الـ Triggers**: 19 trigger
- **المشاهد**: 4 views
- **الحالة**: ✅ جاهز للإنتاج

---

## 🔧 الطريقة الأولى: استخدام السكريبت (الأسهل)

### أولاً: اجعل السكريبت قابل للتنفيذ
```bash
chmod +x setup.sh
```

### ثانياً: شغل السكريبت
```bash
./setup.sh
```

**السكريبت سيطلب منك:**
- ✓ اسم المستخدم (postgres)
- ✓ اسم قاعدة البيانات (howchat)
- ✓ الهوست (localhost)
- ✓ كلمة المرور

**ثم سيقوم تلقائياً بـ:**
- ✓ حذف القاعدة القديمة (اختياري)
- ✓ إنشاء قاعدة جديدة
- ✓ تحميل الـ Schema كاملاً
- ✓ عرض معلومات الاتصال

---

## 🔧 الطريقة الثانية: استخدام psql مباشرة

### 1. من سطر الأوامر

```bash
# بدون كلمة مرور (إذا لم تكن محدد)
psql -U postgres -d howchat -f complete_schema.sql

# مع كلمة مرور
psql -U postgres -d howchat -h localhost -W -f complete_schema.sql

# أو
PGPASSWORD=your_password psql -U postgres -d howchat -f complete_schema.sql
```

### 2. من داخل psql

```bash
# فتح psql
psql -U postgres

# داخل psql، شغل الملف
\i /path/to/complete_schema.sql

# أو
\i complete_schema.sql
```

### 3. إنشاء قاعدة جديدة أولاً

```bash
# إنشاء قاعدة البيانات
psql -U postgres -c "CREATE DATABASE howchat;"

# تحميل الـ Schema
psql -U postgres -d howchat -f complete_schema.sql
```

---

## 📍 مواقع الملفات

```
/home/ayoub-dev-sf/Desktop/Howchat/database/
├── complete_schema.sql          ← ملف الـ Schema الشامل (استخدم هذا)
├── setup.sh                      ← سكريبت الإعداد التلقائي
├── MERGE_DOCUMENTATION.md        ← توثيق الدمج
├── schema.sql                    ← الملف الأصلي (قديم)
└── NEW_SUPPLIERS_AND_RETURNS_SCHEMA.sql ← الملف الجديد (قديم)
```

---

## ⚠️ متطلبات مهمة

### 1. PostgreSQL
```
✓ الإصدار: 12 أو أحدث
✓ حالة التثبيت: يجب أن يكون مثبتاً ومشغلاً
```

### 2. المستخدم
```
✓ له صلاحية إنشاء قواعد بيانات
✓ له صلاحية التعديل على القاعدة
```

### 3. المسافة
```
✓ حوالي 10 MB تخزين خالي
```

---

## 🔐 البيانات الافتراضية

### مسؤول النظام
```
Username: admin
Password: admin123

⚠️  يجب تغييرها فوراً في الإنتاج!
```

### إعدادات افتراضية
```
- اسم المتجر: متجري
- العملة: DZD (دينار جزائري)
- نسبة الضريبة: 0%
- بادئة الفاتورة: INV-
- حد التنبيه للمخزون: 10 وحدات
```

### أسباب الإرجاع الافتراضية
```
1. عيب في المنتج
2. المنتج تالف
3. انتهاء الصلاحية
4. منتج خاطئ
5. تغيير الرأي
6. أخرى
```

---

## ✅ التحقق من النجاح

### بعد التشغيل مباشرة، قم بـ:

```bash
# الاتصال بقاعدة البيانات
psql -U postgres -d howchat

# داخل psql:
# 1. عرض الجداول
\dt

# 2. عرض المشاهد
\dv

# 3. عد الجداول
SELECT count(*) FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
-- النتيجة المتوقعة: 31

# 4. عرض المسؤول الافتراضي
SELECT id, username, full_name, role FROM users;

# 5. عرض أسباب الإرجاع
SELECT * FROM return_reasons;

# 6. عرض الـ Triggers
SELECT trigger_name FROM information_schema.triggers 
WHERE trigger_schema = 'public' ORDER BY trigger_name;

# 7. الخروج من psql
\q
```

---

## 🐛 استكشاف الأخطاء

### الخطأ: "database does not exist"
```bash
# الحل: إنشاء قاعدة البيانات أولاً
psql -U postgres -c "CREATE DATABASE howchat;"
```

### الخطأ: "permission denied"
```bash
# الحل: منح الصلاحيات
psql -U postgres -c "ALTER USER postgres CREATEDB;"
```

### الخطأ: "extension does not exist"
```bash
# الحل: قد يتم تثبيته تلقائياً، أو شغل يدويّاً:
psql -U postgres -d howchat -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
```

### الخطأ: "relation already exists"
```bash
# الحل: حذف القاعدة وإنشاء قاعدة جديدة
psql -U postgres -c "DROP DATABASE IF EXISTS howchat;"
psql -U postgres -c "CREATE DATABASE howchat;"
psql -U postgres -d howchat -f complete_schema.sql
```

### الملف الشامل يأخذ وقت طويل للتشغيل
```
ملاحظة: تشغيل 947 سطر من الـ SQL قد يأخذ 5-15 ثانية
هذا طبيعي تماماً - لا تقاطع التشغيل
```

---

## 📊 هيكل الجداول الرئيسية

### نظام الموردين
```
suppliers (الموردين)
  ├── supplier_prices (أسعار الموردين)
  ├── purchase_orders (طلبات الشراء)
  │   ├── purchase_order_items (تفاصيل الطلب)
  │   └── supplier_invoices (فواتير الموردين)
  │       └── supplier_payments (دفعات الموردين)
  └── supplier_returns (مرتجعات الموردين)
      └── supplier_return_items (تفاصيل الإرجاع)
```

### نظام الإرجاع من العملاء
```
customer_returns (مرتجعات العملاء)
  ├── customer_return_items (تفاصيل الإرجاع)
  │   └── return_reasons (أسباب الإرجاع)
  └── refunds (استرجاع المال)
```

### العلاقات مع الجداول الأصلية
```
products (المنتجات)
  ├── preferred_supplier_id → suppliers
  └── stock_movements
      ├── customer_return_id → customer_returns
      └── supplier_return_id → supplier_returns

customers (العملاء)
  ├── wallet_balance (رصيد المحفظة)
  └── store_credit (الائتمان بالمتجر)
```

---

## 🎯 الخطوات بعد الإعداد

### 1. تغيير كلمة مرور المسؤول
```sql
UPDATE users 
SET password_hash = 'YOUR_NEW_HASHED_PASSWORD'
WHERE username = 'admin';
```

### 2. إضافة موردين أول
```sql
INSERT INTO suppliers (name, contact_person, phone, email, city)
VALUES ('اسم المورد', 'الاسم', '0661234567', 'email@example.com', 'المدينة');
```

### 3. إضافة أسعار الموردين
```sql
INSERT INTO supplier_prices (supplier_id, product_id, price, min_quantity)
VALUES (supplier_id, product_id, 250, 10);
```

### 4. إنشاء طلب شراء أول
```sql
INSERT INTO purchase_orders (po_number, supplier_id, subtotal, total, created_by_id)
VALUES ('PO-001', supplier_id, 1000, 1100, user_id);
```

---

## 💡 نصائح مهمة

### 1. النسخ الاحتياطية
```bash
# قبل التشغيل
pg_dump -U postgres old_database > backup_old.sql

# بعد التشغيل
pg_dump -U postgres howchat > backup_howchat.sql
```

### 2. الأداء
```bash
# إذا كنت تريد أداء أفضل، شغل VACUUM بعد الإعداد
psql -U postgres -d howchat -c "VACUUM FULL;"
```

### 3. الفهارس
```bash
# تحقق من الفهارس
psql -U postgres -d howchat -c "\di"
```

### 4. حجم قاعدة البيانات
```bash
# اعرض حجم القاعدة
psql -U postgres -d howchat -c "SELECT pg_size_pretty(pg_database_size('howchat'));"
```

---

## 📞 الدعم

إذا واجهت مشاكل:
1. اقرأ الملف `MERGE_DOCUMENTATION.md`
2. تحقق من رسالة الخطأ أعلاه
3. جرب إعادة التشغيل
4. احذف القاعدة وأنشئ قاعدة جديدة

---

## ✨ الملخص

```
✅ ملف واحد شامل
✅ 31 جدول متكامل
✅ 79 فهرس محسن
✅ 19 trigger تلقائي
✅ 4 views مفيدة
✅ جاهز للإنتاج
✅ بدون أخطاء
✅ بدون تعارضات
```

---

## 🚀 ابدأ الآن!

### الطريقة الأسهل:
```bash
chmod +x setup.sh
./setup.sh
```

### أو:
```bash
psql -U postgres -d howchat -f complete_schema.sql
```

**تم! قاعدتك الآن جاهزة للاستخدام! 🎉**

---

**آخر تحديث**: 2024  
**الإصدار**: 2.0  
**الحالة**: ✅ جاهز للإنتاج
