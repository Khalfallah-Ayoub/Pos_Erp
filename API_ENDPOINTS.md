# 🚀 Howchat API Endpoints

**Base URL:** `http://localhost:3000`

---

## 📋 جدول المحتويات

1. [Auth Endpoints](#auth-endpoints)
2. [User Endpoints](#user-endpoints)
3. [Permissions Management](#permissions-management)
4. [Status Codes](#status-codes)

---

## 🔐 Auth Endpoints

### 1️⃣ تسجيل الدخول (Login)

**Endpoint:** `POST /auth/login`

**الوصول:** 🔓 عام (بدون authentication)

**Request Body:**
```json
{
  "username": "admin",
  "password": "Password123"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Password123"
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تسجيل الدخول بنجاح",
  "data": {
    "user": {
      "id": "uuid-here",
      "username": "admin",
      "email": "admin@example.com",
      "fullName": "Admin User",
      "role": "ADMIN",
      "status": "ACTIVE"
    },
    "tokens": {
      "accessToken": "jwt-token-here",
      "refreshToken": "refresh-token-here"
    }
  }
}
```

---

### 2️⃣ تجديد التوكن (Refresh Tokens)

**Endpoint:** `POST /auth/refresh`

**الوصول:** 🔓 عام (يحتاج refreshToken فقط)

**Request Body:**
```json
{
  "refreshToken": "your-refresh-token-here"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "your-refresh-token-here"
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تجديد الرموز بنجاح",
  "data": {
    "accessToken": "new-jwt-token",
    "refreshToken": "new-refresh-token"
  }
}
```

---

### 3️⃣ الحصول على بيانات المستخدم الحالي (Get Current User)

**Endpoint:** `GET /auth/me`

**الوصول:** 🔐 محمي (يحتاج accessToken)

**Headers:**
```
Authorization: Bearer your-access-token-here
Content-Type: application/json
```

**cURL:**
```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer your-access-token-here" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "username": "admin",
    "email": "admin@example.com",
    "fullName": "Admin User",
    "role": "ADMIN",
    "status": "ACTIVE",
    "permissions": [
      {
        "id": "perm-id",
        "feature": "INSTANT_SALE",
        "canView": true,
        "canCreate": true,
        "canEdit": true,
        "canDelete": true
      }
    ]
  }
}
```

---

### 4️⃣ تسجيل الخروج (Logout)

**Endpoint:** `POST /auth/logout`

**الوصول:** 🔐 محمي

**Headers:**
```
Authorization: Bearer your-access-token-here
Content-Type: application/json
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer your-access-token-here" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تسجيل الخروج بنجاح",
  "data": null
}
```

---

### 5️⃣ تغيير كلمة المرور (Change Password)

**Endpoint:** `POST /auth/change-password`

**الوصول:** 🔐 محمي

**Request Body:**
```json
{
  "oldPassword": "OldPassword123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

**متطلبات كلمة المرور:**
- الحد الأدنى 8 أحرف
- يجب أن تحتوي على حرف كبير واحد على الأقل (A-Z)
- يجب أن تحتوي على حرف صغير واحد على الأقل (a-z)
- يجب أن تحتوي على رقم واحد على الأقل (0-9)

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/change-password \
  -H "Authorization: Bearer your-access-token-here" \
  -H "Content-Type: application/json" \
  -d '{
    "oldPassword": "OldPassword123",
    "newPassword": "NewPassword123",
    "confirmPassword": "NewPassword123"
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تغيير كلمة المرور بنجاح",
  "data": null
}
```

---

### 6️⃣ تسجيل جهاز FCM (Register Device)

**Endpoint:** `POST /auth/register-device`

**الوصول:** 🔐 محمي

**Request Body:**
```json
{
  "fcmToken": "firebase-cloud-messaging-token",
  "deviceId": "unique-device-id"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/auth/register-device \
  -H "Authorization: Bearer your-access-token-here" \
  -H "Content-Type: application/json" \
  -d '{
    "fcmToken": "firebase-cloud-messaging-token",
    "deviceId": "unique-device-id"
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تسجيل الجهاز بنجاح",
  "data": null
}
```

---

## 👥 User Endpoints

### 1️⃣ إنشاء مستخدم جديد (Create User)

**Endpoint:** `POST /users`

**الوصول:** 🔐 محمي + Admin فقط

**Request Body:**
```json
{
  "username": "john_worker",
  "password": "Password123",
  "email": "john@example.com",
  "phone": "+966501234567",
  "fullName": "جون محمد علي",
  "role": "WORKER",
  "monthlySalary": 3000,
  "salaryPayDay": 25,
  "hireDate": "2024-01-15",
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
    }
  ]
}
```

**الأدوار المتاحة (Roles):**
- `ADMIN` - مدير النظام
- `WORKER` - موظف
- `DELIVERY_SUPERVISOR` - مشرف التوصيل

**الميزات المتاحة (Features):**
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

**cURL:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_worker",
    "password": "Password123",
    "email": "john@example.com",
    "phone": "+966501234567",
    "fullName": "جون محمد علي",
    "role": "WORKER",
    "monthlySalary": 3000,
    "salaryPayDay": 25,
    "hireDate": "2024-01-15",
    "permissions": [
      {
        "feature": "INSTANT_SALE",
        "canView": true,
        "canCreate": true,
        "canEdit": true,
        "canDelete": false
      }
    ]
  }'
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "تم إنشاء المستخدم بنجاح",
  "data": {
    "id": "uuid-here",
    "username": "john_worker",
    "email": "john@example.com",
    "fullName": "جون محمد علي",
    "role": "WORKER",
    "status": "ACTIVE"
  }
}
```

---

### 2️⃣ الحصول على جميع المستخدمين (Get All Users)

**Endpoint:** `GET /users`

**الوصول:** 🔐 محمي + Admin فقط

**Query Parameters:**
```
?page=1&limit=10&role=WORKER&status=ACTIVE&search=john
```

| Parameter | Type | Default | الوصف |
|-----------|------|---------|--------|
| page | number | 1 | رقم الصفحة |
| limit | number | 10 | عدد النتائج في الصفحة (max: 100) |
| role | string | - | تصفية حسب الدور (ADMIN, WORKER, DELIVERY_SUPERVISOR) |
| status | string | - | تصفية حسب الحالة (ACTIVE, INACTIVE, SUSPENDED) |
| search | string | - | البحث في اسم المستخدم أو الاسم الكامل |

**cURL:**
```bash
curl -X GET "http://localhost:3000/users?page=1&limit=10&role=WORKER&status=ACTIVE" \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1",
      "username": "john_worker",
      "email": "john@example.com",
      "fullName": "جون محمد علي",
      "role": "WORKER",
      "status": "ACTIVE"
    },
    {
      "id": "uuid-2",
      "username": "mary_worker",
      "email": "mary@example.com",
      "fullName": "ماري أحمد",
      "role": "WORKER",
      "status": "ACTIVE"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

### 3️⃣ الحصول على مستخدم محدد (Get User by ID)

**Endpoint:** `GET /users/:id`

**الوصول:** 🔐 محمي + Admin فقط

**cURL:**
```bash
curl -X GET http://localhost:3000/users/user-uuid-here \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "user-uuid-here",
    "username": "john_worker",
    "email": "john@example.com",
    "fullName": "جون محمد علي",
    "phone": "+966501234567",
    "role": "WORKER",
    "status": "ACTIVE",
    "monthlySalary": 3000,
    "salaryPayDay": 25,
    "hireDate": "2024-01-15",
    "permissions": [
      {
        "id": "perm-id",
        "feature": "INSTANT_SALE",
        "canView": true,
        "canCreate": true,
        "canEdit": true,
        "canDelete": false
      }
    ]
  }
}
```

---

### 4️⃣ تحديث مستخدم (Update User)

**Endpoint:** `PUT /users/:id`

**الوصول:** 🔐 محمي + Admin فقط

**Request Body (جميع الحقول اختيارية):**
```json
{
  "username": "john_worker_updated",
  "email": "john.new@example.com",
  "phone": "+966509876543",
  "fullName": "جون محمد علي - محدث",
  "role": "WORKER",
  "status": "ACTIVE",
  "monthlySalary": 3500,
  "salaryPayDay": 1,
  "hireDate": "2024-01-15"
}
```

**cURL:**
```bash
curl -X PUT http://localhost:3000/users/user-uuid-here \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "جون محمد علي - محدث",
    "monthlySalary": 3500,
    "status": "ACTIVE"
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تحديث المستخدم بنجاح",
  "data": {
    "id": "user-uuid-here",
    "username": "john_worker",
    "email": "john.new@example.com",
    "fullName": "جون محمد علي - محدث",
    "role": "WORKER",
    "status": "ACTIVE"
  }
}
```

---

### 5️⃣ حذف مستخدم (Delete User)

**Endpoint:** `DELETE /users/:id`

**الوصول:** 🔐 محمي + Admin فقط

**⚠️ ملاحظة:** لا يمكنك حذف حسابك الخاص

**cURL:**
```bash
curl -X DELETE http://localhost:3000/users/user-uuid-here \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم حذف المستخدم بنجاح",
  "data": null
}
```

---

### 6️⃣ تفعيل حساب مستخدم (Activate User)

**Endpoint:** `POST /users/:id/activate`

**الوصول:** 🔐 محمي + Admin فقط

**cURL:**
```bash
curl -X POST http://localhost:3000/users/user-uuid-here/activate \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تفعيل الحساب بنجاح",
  "data": null
}
```

---

### 7️⃣ إيقاف حساب مستخدم (Suspend User)

**Endpoint:** `POST /users/:id/suspend`

**الوصول:** 🔐 محمي + Admin فقط

**⚠️ ملاحظة:** لا يمكنك إيقاف حسابك الخاص

**cURL:**
```bash
curl -X POST http://localhost:3000/users/user-uuid-here/suspend \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تعليق الحساب بنجاح",
  "data": null
}
```

---

## 🔒 Permissions Management

### 1️⃣ الحصول على صلاحيات المستخدم (Get User Permissions)

**Endpoint:** `GET /users/:id/permissions`

**الوصول:** 🔐 محمي + Admin فقط

**cURL:**
```bash
curl -X GET http://localhost:3000/users/user-uuid-here/permissions \
  -H "Authorization: Bearer your-admin-token" \
  -H "Content-Type: application/json"
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "perm-id-1",
      "feature": "INSTANT_SALE",
      "canView": true,
      "canCreate": true,
      "canEdit": true,
      "canDelete": false
    },
    {
      "id": "perm-id-2",
      "feature": "INVENTORY",
      "canView": true,
      "canCreate": true,
      "canEdit": false,
      "canDelete": false
    }
  ]
}
```

---

### 2️⃣ تحديث صلاحيات المستخدم (Update User Permissions)

**Endpoint:** `PUT /users/:id/permissions`

**الوصول:** 🔐 محمي + Admin فقط

**Request Body:**
```json
{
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
      "feature": "CUSTOMERS",
      "canView": true,
      "canCreate": false,
      "canEdit": false,
      "canDelete": false
    },
    {
      "feature": "REPORTS",
      "canView": true,
      "canCreate": false,
      "canEdit": false,
      "canDelete": false
    }
  ]
}
```

**cURL:**
```bash
curl -X PUT http://localhost:3000/users/user-uuid-here/permissions \
  -H "Authorization: Bearer your-admin-token" \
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
      }
    ]
  }'
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "تم تحديث الصلاحيات بنجاح",
  "data": [
    {
      "id": "perm-id-1",
      "feature": "INSTANT_SALE",
      "canView": true,
      "canCreate": true,
      "canEdit": true,
      "canDelete": true
    },
    {
      "id": "perm-id-2",
      "feature": "INVENTORY",
      "canView": true,
      "canCreate": true,
      "canEdit": true,
      "canDelete": true
    }
  ]
}
```

---

## 📊 Status Codes

| Code | Meaning | الوصف |
|------|---------|--------|
| 200 | OK | نجحت جميع العمليات |
| 201 | Created | تم إنشاء مورد جديد |
| 400 | Bad Request | البيانات غير صحيحة أو ناقصة |
| 401 | Unauthorized | لم يتم توفير accessToken أو انتهت صلاحيته |
| 403 | Forbidden | ليس لديك صلاحيات كافية (ليس admin) |
| 404 | Not Found | المورد غير موجود |
| 409 | Conflict | تضارب في البيانات (مثل اسم مستخدم موجود) |
| 422 | Unprocessable Entity | خطأ في التحقق من البيانات |
| 429 | Too Many Requests | تم تجاوز حد الطلبات |

---

## 🔑 معلومات مهمة

### توكن JWT

بعد تسجيل الدخول بنجاح، ستتلقى:
- **accessToken**: استخدمه في رأس Authorization لجميع الطلبات المحمية (يصلح لمدة 15 دقيقة)
- **refreshToken**: استخدمه لتجديد accessToken عند انتهاء صلاحيته (يصلح لمدة 7 أيام)

### صيغة Authorization Header:
```
Authorization: Bearer eyJhbGc...token-content...here
```

### ملاحظات أمان:
- احفظ الـ tokens في مكان آمن
- لا تشارك الـ tokens مع أحد
- جدّد accessToken قبل انتهاء صلاحيته
- احذف الـ tokens عند تسجيل الخروج

---

## ✨ أمثلة عملية

### مثال 1: دورة تسجيل دخول كاملة

```bash
# 1. تسجيل الدخول
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Password123"
  }'

# سيرجع:
# {
#   "data": {
#     "tokens": {
#       "accessToken": "YOUR_TOKEN_HERE",
#       "refreshToken": "YOUR_REFRESH_TOKEN_HERE"
#     }
#   }
# }

# 2. استخدام التوكن
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 3. تسجيل الخروج
curl -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### مثال 2: إنشاء موظف جديد

```bash
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "ahmad_sales",
    "password": "Ahmad@2024Secure",
    "email": "ahmad@shop.com",
    "phone": "+966501234567",
    "fullName": "أحمد محمد الدعيجي",
    "role": "WORKER",
    "monthlySalary": 2500,
    "salaryPayDay": 25,
    "hireDate": "2024-03-24",
    "permissions": [
      {
        "feature": "INSTANT_SALE",
        "canView": true,
        "canCreate": true,
        "canEdit": false,
        "canDelete": false
      },
      {
        "feature": "INVENTORY",
        "canView": true,
        "canCreate": false,
        "canEdit": false,
        "canDelete": false
      }
    ]
  }'
```

---

**تم إنشاء الملف:**  `API_ENDPOINTS.md` في مجلد المشروع الأب ✅
