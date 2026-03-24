# 🎯 Backend Prompts - لكل صفحة/نظام

استخدم هذه الـ Prompts مع Copilot لإنشاء الـ Backend لكل نظام.

---

## 1️⃣ نظام الموردين (Suppliers) - النمط الأساسي

### Prompt 1: إنشاء الواجهات والـ DTOs

```prompt
أنا أنشئ نظام إدارة موردين في Howchat باستخدام Node.js + Express + PostgreSQL.

أحتاج إنشاء الملفات التالية باتباع SOLID Principles و Design Patterns:

1. src/modules/suppliers/interfaces/ISupplier.ts
   - واجهة للبيانات الأساسية (id, name, contact_person, phone, email, etc)

2. src/modules/suppliers/interfaces/ISupplierRepository.ts
   - Repository interface مع الدوال: create, findAll, findById, update, delete, findByCity
   - جميع الدوال تعود Promise

3. src/modules/suppliers/interfaces/ISupplierService.ts
   - Service interface مع نفس الدوال + validation

4. src/modules/suppliers/interfaces/ISupplierValidator.ts
   - Validator interface مع دوال التحقق

5. src/modules/suppliers/dto/CreateSupplierDto.ts
   - DTO لإنشاء مورد جديد مع fields: name, contact_person, phone, email, address, city, payment_terms

6. src/modules/suppliers/dto/UpdateSupplierDto.ts
   - DTO لتحديث المورد (نفس الحقول لكن اختيارية)

7. src/modules/suppliers/dto/SupplierResponseDto.ts
   - DTO للاستجابة مع الحقول الكاملة

اتبع SOLID Principles، استخدم TypeScript strict mode، اجعل الكود clean وسهل الصيانة.
```

### Prompt 2: إنشاء Repository

```prompt
أنا أنشئ SupplierRepository الذي يطبق ISupplierRepository.

المتطلبات:
1. تطبيق الواجهة ISupplierRepository
2. استخدام PostgreSQL Client (node-postgres / pg)
3. تطبيق CRUD operations كاملة
4. إضافة error handling مناسب
5. استخدام prepared statements لتجنب SQL Injection
6. إرجاع SupplierResponseDto بدلاً من raw DB data

الملف: src/modules/suppliers/repository/SupplierRepository.ts

اجعل الأمثلة عملية وجاهزة للعمل الفوري.
```

### Prompt 3: إنشاء Service

```prompt
أنا أنشئ SupplierService الذي يطبق ISupplierService.

المتطلبات:
1. تطبيق الواجهة ISupplierService
2. Dependency Injection للـ Repository و Validator
3. Business Logic مثل: تحديث total_debt، التحقق من البيانات
4. معالجة الأخطاء بشكل آمن
5. استخدام custom exceptions (NotFoundException, ValidationException)
6. Logging للعمليات المهمة

الملف: src/modules/suppliers/service/SupplierService.ts

طبق SOLID Principles، استخدم async/await، اجعل الكود خالي من Side Effects.
```

### Prompt 4: إنشاء Validator

```prompt
أنا أنشئ SupplierValidator الذي يطبق ISupplierValidator.

المتطلبات:
1. التحقق من الحقول المطلوبة (required fields)
2. التحقق من صيغة البريد الإلكتروني
3. التحقق من صيغة رقم الهاتف
4. التحقق من أن الاسم ليس فارغاً
5. التحقق من أن credit_limit موجب (إن وجد)
6. إرجاع list من الأخطاء (array of strings)

الملف: src/modules/suppliers/validator/SupplierValidator.ts

اجعل الرسائل واضحة وباللغة العربية إن أمكن.
```

### Prompt 5: إنشاء Controller

```prompt
أنا أنشئ SupplierController للتعامل مع HTTP Requests.

المتطلبات:
1. Dependency Injection للـ Service
2. Endpoints:
   - POST /api/suppliers (create)
   - GET /api/suppliers (getAll مع pagination)
   - GET /api/suppliers/:id (getById)
   - PUT /api/suppliers/:id (update)
   - DELETE /api/suppliers/:id (delete)

3. معالجة الـ Request/Response بشكل صحيح
4. إرجاع JSON responses منسقة
5. معالجة الأخطاء بشكل آمن
6. Validation قبل استدعاء Service

الملف: src/modules/suppliers/controller/SupplierController.ts

استخدم proper HTTP status codes، اجعل الـ responses موحدة.
```

### Prompt 6: إنشاء Routes

```prompt
أنا أنشئ routes لنظام الموردين.

المتطلبات:
1. استخدام Express Router
2. ربط جميع endpoints من الـ Controller
3. إضافة middleware للتحقق من الـ Auth
4. إضافة middleware للـ Validation

الملف: src/modules/suppliers/routes/supplierRoutes.ts

اجعلها واضحة وسهلة الفهم.
```

---

## 2️⃣ نظام أسعار الموردين (Supplier Prices)

```prompt
اتبع نفس النمط من الموردين:
1. إنشاء الواجهات والـ DTOs
2. إنشاء Repository
3. إنشاء Service
4. إنشاء Validator
5. إنشاء Controller
6. إنشاء Routes

المتطلبات الإضافية:
- ربط كل سعر بـ supplier_id و product_id
- التحقق من أن السعر موجب
- دعم pagination للقائمة
- يمكن البحث حسب supplier أو product

استخدم نفس الـ SOLID Principles والـ Design Patterns من الموردين.
```

---

## 3️⃣ نظام طلبات الشراء (Purchase Orders)

```prompt
اتبع نفس النمط لكن أضف:

1. الواجهات والـ DTOs
2. Repository مع:
   - findBySupplierId
   - findByStatus
   - findByDate range
   - updateStatus

3. Service مع:
   - حساب الإجمالي تلقائياً
   - تحديث status تلقائياً
   - التحقق من أن supplier موجود
   - تتبع تغييرات الحالة

4. Relationships:
   - كل PO له supplier_id
   - كل PO له عدة purchase_order_items
   - تحديث المخزون عند status = RECEIVED

5. Events:
   - عند إنشاء PO: log event
   - عند استقبال PO: تحديث المخزون + log

استخدم Observer Pattern للـ events.
```

---

## 4️⃣ نظام العملاء (Customers)

```prompt
اتبع نفس النمط:

1. الواجهات والـ DTOs
2. Repository مع:
   - findByPhone
   - findByName (search)
   - findByCity
   - getAllActive
   - getTotalDebt

3. Service مع:
   - حساب total_debt تلقائياً
   - تحديث wallet_balance
   - التحقق من credit_limit
   - البحث advanced

4. Relationships:
   - كل customer له عدة sales
   - كل customer له عدة debts
   - كل customer له عدة returns

5. Features:
   - البحث الذكي (name, phone)
   - الترتيب والتصفية
   - Pagination

استخدم Strategy Pattern للبحث المختلف.
```

---

## 5️⃣ نظام إرجاع العملاء (Customer Returns)

```prompt
اتبع النمط لكن أضف:

1. الواجهات والـ DTOs
2. Repository مع:
   - findBySaleId
   - findByCustomerId
   - findByStatus
   - findByDateRange

3. Service مع:
   - التحقق من أن البيع موجود
   - التحقق من أن السلعة موجودة في البيع
   - تحديث status الإرجاع
   - معالجة استرجاع المال
   - تحديث المخزون (إذا تم الموافقة)

4. Workflows:
   - PENDING → APPROVED → REFUNDED
   - أو PENDING → REJECTED
   
5. Side Effects:
   - عند APPROVED: تحديث مخزون المنتج
   - عند REFUNDED: تحديث رصيد العميل (wallet أو refund)
   - log كل تغيير

6. Validations:
   - التحقق من الكمية
   - التحقق من السبب
   - التحقق من أن العملية متاحة
```

---

## 6️⃣ نظام المبيعات (Sales)

```prompt
نظام معقد يحتاج:

1. الواجهات والـ DTOs
2. Repository مع:
   - findByCustomerId
   - findByDateRange
   - findBySeller
   - findByStatus
   - getStats (total revenue, etc)

3. Service مع:
   - حساب الإجمالي والضريبة تلقائياً
   - تحديث مخزون المنتجات
   - إنشاء debt إذا كان payment آجل
   - تحديث معلومات العميل (total_purchases, total_debt)

4. Relationships:
   - كل sale له عدة sale_items
   - كل sale لها customer (optional)
   - كل sale لها seller

5. Complex Logic:
   - Calculate total من items
   - Apply discount
   - Calculate tax
   - Update customer stats
   - Create delivery task إذا needed
   - Create debt record

استخدم Transaction pattern للعمليات المعقدة.
```

---

## 7️⃣ نظام المهام والتوصيل (Tasks & Delivery)

```prompt
نظام موزع:

1. الواجهات والـ DTOs
2. Repository مع التصفية والترتيب المتقدم
3. Service مع:
   - إنشاء task من sale
   - تعيين delivery supervisor
   - تحديث status
   - تسجيل payment on delivery
   - تتبع الموقع

4. Status Flow:
   - PENDING → ASSIGNED → PICKED_UP → IN_PROGRESS → COMPLETED
   - أو CANCELLED / FAILED

5. Notifications:
   - عند تعيين task: إرسال notification
   - عند تحديث status: إرسال notification
   - عند تأخير: alert

استخدم Observer Pattern للإشعارات.
```

---

## 8️⃣ نظام التقارير (Reports & Analytics)

```prompt
نظام التقارير الذي لا يعدل البيانات:

1. Read-only Repositories
2. Services التي تحسب الإحصائيات:
   - Daily Reports
   - Supplier Performance
   - Product Return Rate
   - Customer Analytics
   - Revenue Trends

3. Endpoints:
   - GET /api/reports/daily
   - GET /api/reports/suppliers/performance
   - GET /api/reports/products/returns
   - GET /api/reports/customers
   - GET /api/reports/revenue

4. Features:
   - Date Range filtering
   - Export to CSV/PDF
   - Charts data (JSON)

استخدم Aggregation queries للأداء الأفضل.
```

---

## 🔐 نظام الأمان والمصادقة (Auth)

```prompt
نظام مصادقة آمن:

1. JWT Tokens (access + refresh)
2. Password Hashing (bcrypt)
3. Role-based Access Control (RBAC)
4. Permissions middleware
5. Rate limiting
6. API Key validation

المتطلبات:
- Login endpoint
- Refresh token endpoint
- Logout endpoint
- Change password endpoint
- Auth middleware (للـ protected routes)

استخدم Security best practices.
```

---

## 📋 الخطوات المشتركة لكل نظام

### 1. **إنشاء الملفات الأساسية**
```
interfaces/ → Repository, Service, Validator, Entity
dto/ → Create, Update, Response
repository/ → Database access
service/ → Business logic
controller/ → HTTP handlers
routes/ → Express Router
validator/ → Input validation
```

### 2. **الترتيب الموصى به**
```
1. Interfaces (التصاميم)
2. DTOs (نقل البيانات)
3. Validator (التحقق)
4. Repository (الوصول للبيانات)
5. Service (منطق العمل)
6. Controller (معالجة الطلبات)
7. Routes (ربط الـ endpoints)
```

### 3. **Testing**
```
Unit Tests للـ:
- Validator
- Service (مع mock Repository)
- Controller (مع mock Service)

Integration Tests للـ:
- Repository مع قاعدة البيانات
- Endpoints الكاملة
```

### 4. **Documentation**
```
- JSDoc للدوال المهمة
- README.md لكل module
- API documentation (Swagger)
```

---

## 🎯 التسلسل المقترح للتطوير

```
الأسبوع 1:
└─ Infrastructure + Auth + Basic Setup

الأسبوع 2:
└─ Suppliers (كنموذج)
   ├─ Supplier Prices
   └─ Purchase Orders

الأسبوع 3:
└─ Customers
   ├─ Customer Returns
   └─ Supplier Returns

الأسبوع 4:
└─ Sales
   ├─ Inventory Management
   └─ Debts

الأسبوع 5:
└─ Tasks & Delivery
   └─ Notifications

الأسبوع 6:
└─ Reports & Analytics
   └─ Testing & Optimization
```

---

**استخدم هذه الـ Prompts بالترتيب!**  
**كل prompt يبني على النموذج الأساسي.**
