# 📋 Tasks & Deliveries Module - Complete Implementation Plan

**التاريخ:** 2026-03-26
**الحالة:** ✅ تحليل شامل ومخطط للتنفيذ
**النسخة:** v1.0

---

## 📌 نظرة عامة على المشروع

### الهدف
بناء نظام متكامل لإدارة المهمات والتوصيلات يدعم:
- **إنشاء وإدارة المهمات** (مخزن، توصيل، مهام عامة)
- **تتبع حالة المهمات** (معلقة → مكلف → قيد التنفيذ → مكتملة)
- **إدارة التوصيلات** مع جمع المدفوعات
- **سجل تاريخي** لجميع التحديثات
- **الموقع الجغرافي** للتوصيلات
- **دعم المزامنة Offline**

### الحالة الحالية في قاعدة البيانات
✅ **Task Model موجودة** في Prisma schema (Lines 877-936)
✅ **TaskStatusHistory Model موجودة** (Lines 939-953)
✅ **TaskType, TaskStatus, TaskPriority Enums موجودة**
✅ **جميع العلاقات محددة صحيحة**

---

## 🏗️ تحليل قاعدة البيانات

### Task Model - الحقول الرئيسية

```typescript
// المعلومات الأساسية
id                String        // UUID - معرف فريد
title             String        // عنوان المهمة
description       String?       // وصف تفصيلي
type              TaskType      // DELIVERY | STORE_TASK | GENERAL
status            TaskStatus    // PENDING | ASSIGNED | PICKED_UP | IN_PROGRESS | COMPLETED | CANCELLED | FAILED
priority          TaskPriority  // LOW | NORMAL | HIGH | URGENT

// الفاعلون
createdById       String        // من أنشأ المهمة (User → CreatedBy)
assignedToId      String?       // من مكلف بالمهمة (User → AssignedTo)
customerId        String?       // العميل (للتوصيلات)

// موقع التوصيل
deliveryAddress   String?       // العنوان الكامل
latitude          Decimal       // للخريطة
longitude         Decimal       // للخريطة
locationNote      String?       // ملاحظات الموقع (مثل: "الباب الأحمر")

// الدفع عند التوصيل
paymentMethod     PaymentMethod?  // CASH | DEFERRED | MIXED | CARD | TRANSFER
amountToCollect   Decimal?      // المبلغ المراد تحصيله
amountCollected   Decimal?      // المبلغ الفعلي المستلم

// الأوقات
scheduledAt       DateTime?     // موعد التنفيذ المحدد
pickedUpAt        DateTime?     // وقت أخذ الطلب من المحل
completedAt       DateTime?     // وقت الإكمال

// الملاحظات
notes             String?       // ملاحظات عامة
completionNote    String?       // ملاحظة عند الإكمال (مثل: "تم التوصيل بنجاح")
proofImageUrls    String[]      // صور إثبات التوصيل (Array من الروابط)

// سجل التحديثات
statusHistory     TaskStatusHistory[]  // جميع تغييرات الحالة

// المزامنة Offline
localId           String?       // معرف محلي قبل المزامنة
isSynced          Boolean       // هل تم مزامنة مع السيرفر
syncedAt          DateTime?     // وقت آخر مزامنة

// الوقت
createdAt         DateTime      // تاريخ الإنشاء
updatedAt         DateTime      // تاريخ آخر تحديث
deletedAt         DateTime?     // للحذف الناعم (Soft Delete)
```

### TaskStatusHistory Model - تتبع التغييرات

```typescript
id                String        // UUID
taskId            String        // مرجع للمهمة
fromStatus        TaskStatus?   // الحالة السابقة (null عند الإنشاء)
toStatus          TaskStatus    // الحالة الجديدة
note              String?       // ملاحظة التغيير (مثل: "تأخر بسبب الزحام")
changedById       String?       // من قام بالتغيير
createdAt         DateTime      // وقت التغيير
```

### العلاقات المهمة

```
Task ←→ User (createdBy) - من أنشأ المهمة
Task ←→ User (assignedTo) - من مكلف بالمهمة
Task ←→ Customer - العميل (للتوصيلات والمتابعة)
Task ←→ TaskStatusHistory[] - سجل التحديثات
```

### Enums الموجودة

```typescript
TaskType {
  DELIVERY      // مهام التوصيل
  STORE_TASK    // مهام المحل (جرد، تنظيف، إلخ)
  GENERAL       // مهام عامة
}

TaskStatus {
  PENDING       // معلقة - لم تُعين لأحد بعد
  ASSIGNED      // معينة - تم تكليف موظف لكن لم يأخذها من المحل
  PICKED_UP     // مأخوذة - الموظف أخذ الطلب من المحل
  IN_PROGRESS   // قيد التنفيذ - الموظف في الطريق أو في مكان التوصيل
  COMPLETED     // مكتملة - تم التوصيل/الإنجاز بنجاح
  CANCELLED     // ملغاة - تم إلغاء المهمة
  FAILED        // فشلت - لم يتمكن من إكمالها
}

TaskPriority {
  LOW           // منخفضة
  NORMAL        // عادية
  HIGH          // عالية
  URGENT        // عاجلة
}

PaymentMethod {
  CASH          // دفع نقدي
  DEFERRED      // تأجيل الدفع (دين)
  MIXED         // جزء نقدي وجزء مؤجل
  CARD          // دفع ببطاقة
  TRANSFER      // تحويل بنكي
}
```

---

## 📊 جدول المهمات والحالات

### حالات انتقالات Task

```
┌─────────────┐
│   PENDING   │  ← عند الإنشاء
└──────┬──────┘
       │ assign()
       ↓
┌─────────────┐
│  ASSIGNED   │  ← تم تكليف موظف
└──────┬──────┘    (لم يأخذ الطلب بعد)
       │ pickUp()
       ↓
┌─────────────┐
│  PICKED_UP  │  ← الموظف أخذ الطلب من المحل
└──────┬──────┘
       │ start()
       ↓
┌──────────────────┐
│  IN_PROGRESS     │  ← قيد التنفيذ
└──────┬──────┬────┘
       │      │
       │      └─ cancel() → CANCELLED ❌
       │
       ├─ complete() → COMPLETED ✅
       │
       └─ fail() → FAILED ⚠️
```

### انتقالات من أي حالة

```
أي حالة (ما عدا COMPLETED/CANCELLED/FAILED)
      ↓
   cancel() → CANCELLED ❌
```

---

## 🔗 التكاملات مع الوحدات الأخرى

### 1. **Integration مع Users Module**

```
- createdBy → User (من أنشأ المهمة)
- assignedTo → User (من مكلف بالمهمة)
- Need: التحقق من وجود User قبل الإنشاء/التعديل
```

### 2. **Integration مع Customers Module**

```
- customerId → Customer (للتوصيلات)
- Need: التحقق من وجود Customer
- Future: تحديث آخر مهمة توصيل للعميل
```

### 3. **Integration مع Sales Module** (للمستقبل)

```
- Future: ربط التوصيل بـ Sale معينة
- collectPayment() قد يتم الدفع أثناء التوصيل
```

### 4. **Integration مع Notifications Module** (للمستقبل)

```
- عند تكليف مهمة → إشعار للموظف
- عند تغيير الحالة → إشعار لمن أنشأها
- عند إكمال التوصيل → إشعار للعميل (Firebase Push)
```

---

## 📋 الـ Endpoints المطلوبة

### 1. **CRUD Endpoints (3)**

#### 1.1 `POST /api/tasks` - إنشاء مهمة جديدة
```
Request Body:
{
  title: string (min 3, max 200)
  description: string? (max 500)
  type: "DELIVERY" | "STORE_TASK" | "GENERAL"
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT" (default: NORMAL)

  // للتوصيلات
  customerId: string? (UUID)
  deliveryAddress: string?
  latitude: number?
  longitude: number?
  locationNote: string?

  // دفع عند التوصيل
  paymentMethod: PaymentMethod?
  amountToCollect: number?

  // التوقيت
  scheduledAt: datetime?
  notes: string?
}

Response:
{
  success: true,
  data: TaskResponseDto,
  timestamp: "2026-03-26T..."
}

HTTP Status: 201 Created
Errors: 400 (validation), 401 (unauthorized), 422 (business logic)
```

#### 1.2 `GET /api/tasks` - الحصول على المهمات
```
Query Parameters:
- page: number (default: 1)
- limit: number (default: 10, max: 100)
- status: TaskStatus? (filter by status)
- type: TaskType? (filter by type)
- priority: TaskPriority?
- assignedToId: string? (filter by user)
- sortBy: "createdAt" | "scheduledAt" | "priority" (default: createdAt)
- sortOrder: "asc" | "desc" (default: desc)

Response:
{
  success: true,
  data: {
    items: TaskResponseDto[],
    pagination: {
      page: 1,
      limit: 10,
      total: 45,
      totalPages: 5
    }
  }
}

HTTP Status: 200 OK
```

#### 1.3 `GET /api/tasks/:id` - الحصول على مهمة محددة
```
Response:
{
  success: true,
  data: TaskDetailResponseDto  // شامل جميع البيانات + statusHistory
}

HTTP Status: 200 OK
Errors: 404 (not found)
```

---

### 2. **Status Management Endpoints (5)**

#### 2.1 `POST /api/tasks/:id/assign` - تكليف المهمة
```
Request Body:
{
  assignedToId: string (UUID)
  note: string? (سبب التكليف)
}

Changes:
- status: PENDING → ASSIGNED
- assignedTo: set user
- Record in statusHistory

HTTP Status: 200 OK
Errors: 404, 400 (already assigned), 422 (invalid user)
```

#### 2.2 `POST /api/tasks/:id/pick-up` - أخذ الطلب
```
Request Body:
{
  note: string?
}

Changes:
- status: ASSIGNED → PICKED_UP
- pickedUpAt: current time
- Record in statusHistory

HTTP Status: 200 OK
Errors: 404, 400 (invalid status transition)
```

#### 2.3 `POST /api/tasks/:id/start` - بدء التنفيذ
```
Request Body:
{
  note: string?
  latitude: number? (current location)
  longitude: number? (current location)
}

Changes:
- status: PICKED_UP → IN_PROGRESS
- Record in statusHistory
- Update location if provided

HTTP Status: 200 OK
```

#### 2.4 `POST /api/tasks/:id/complete` - إكمال المهمة
```
Request Body:
{
  completionNote: string?
  amountCollected: number? (for COD tasks)
  proofImageUrls: string[]? (صور التوصيل)
}

Changes:
- status: IN_PROGRESS → COMPLETED
- completedAt: current time
- amountCollected: update if COD
- Record in statusHistory

HTTP Status: 200 OK
Errors: 404, 422 (amount exceeds amountToCollect)
```

#### 2.5 `POST /api/tasks/:id/cancel` - إلغاء المهمة
```
Request Body:
{
  reason: string? (سبب الإلغاء)
}

Changes:
- status: any → CANCELLED
- Record in statusHistory

HTTP Status: 200 OK
Errors: 404, 400 (already completed/cancelled)
```

---

### 3. **Query Endpoints (4)**

#### 3.1 `GET /api/tasks/pending` - المهمات المعلقة
```
Query Parameters:
- limit: number (default: 20)

Response: Array of Tasks with status = PENDING or ASSIGNED
Sorted by: priority (URGENT → LOW), then createdAt
```

#### 3.2 `GET /api/tasks/assigned-to/:userId` - مهمات موظف
```
Query Parameters:
- status: TaskStatus? (default: exclude COMPLETED/CANCELLED)
- limit: number
- sortBy: "scheduledAt" | "priority"

Response: Tasks assigned to specific user
```

#### 3.3 `GET /api/tasks/delivery` - مهام التوصيل
```
Query Parameters:
- status: TaskStatus?
- limit: number

Response: Tasks with type = DELIVERY only
Include customer info + amount to collect
```

#### 3.4 `GET /api/tasks/by-customer/:customerId` - مهمات عميل
```
Response: All tasks related to specific customer
Sorted by createdAt DESC
```

---

### 4. **Status History Endpoint (1)**

#### 4.1 `GET /api/tasks/:id/status-history` - سجل تغييرات الحالة
```
Response:
{
  success: true,
  data: {
    taskId: string,
    history: [
      {
        id: string,
        fromStatus: "PENDING",
        toStatus: "ASSIGNED",
        note: "تم التكليف لأحمد",
        changedAt: "2026-03-26T10:30:00Z",
        changedBy: { id, fullName }
      },
      ...
    ]
  }
}
```

---

## 📂 هيكل المجلدات

```
/server/src/modules/tasks/
├── controller/
│   ├── TaskController.ts       (HTTP handlers - 12 endpoints)
│   └── index.ts
├── service/
│   ├── TaskService.ts          (Business logic + custom errors)
│   ├── TaskStatusService.ts    (Status transition logic)
│   └── index.ts
├── repository/
│   ├── TaskRepository.ts       (Data access)
│   ├── TaskStatusHistoryRepository.ts
│   └── index.ts
├── dto/
│   ├── task.dto.ts             (Zod schemas)
│   ├── response.dto.ts         (Transform objects)
│   └── index.ts
├── interfaces/
│   ├── ITask.ts                (Entity interface)
│   ├── ITaskService.ts         (Service contract)
│   ├── ITaskRepository.ts      (Repository contract)
│   └── index.ts
├── routes/
│   └── index.ts                (Route factory)
├── errors/
│   ├── TaskNotFoundError.ts
│   ├── InvalidStatusTransitionError.ts
│   ├── InvalidAssignmentError.ts
│   └── index.ts
└── index.ts                    (Module export)
```

---

## 🎯 خطوات التنفيذ المرحلي

### **Phase 1: Infrastructure (الأساس)**

**الملفات:**
1. ✅ `interfaces/ITask.ts` - Entity interface
2. ✅ `interfaces/ITaskService.ts` - Service contract
3. ✅ `interfaces/ITaskRepository.ts` - Repository contract
4. ✅ `dto/task.dto.ts` - Zod validation schemas
5. ✅ `dto/response.dto.ts` - Response DTOs
6. ✅ `errors/*.ts` - Custom error classes

**الدقة:** الفهم الدقيق للبيانات والـ Enums

---

### **Phase 2: Data Layer (قاعدة البيانات)**

**الملفات:**
1. ✅ `repository/TaskRepository.ts`
   - `create(data)` - إنشاء مهمة
   - `findById(id)` - جلب مهمة
   - `findAll(options)` - جميع المهمات مع تصفية
   - `findPending()` - المهمات المعلقة
   - `findByAssignedUser(userId)` - مهمات موظف
   - `findDeliveries()` - مهام التوصيل
   - `update(id, data)` - تحديث
   - `updateStatus(id, status)` - تغيير الحالة
   - `delete(id)` - حذف ناعم

2. ✅ `repository/TaskStatusHistoryRepository.ts`
   - `create(taskId, fromStatus, toStatus, note)` - تسجيل تغيير الحالة
   - `findByTaskId(id)` - سجل المهمة

---

### **Phase 3: Business Logic (منطق الأعمال)**

**الملفات:**
1. ✅ `service/TaskService.ts`
   - Core CRUD operations
   - Data validation
   - Error handling

2. ✅ `service/TaskStatusService.ts`
   - `assign(taskId, userId)` - تكليف المهمة
   - `pickUp(taskId)` - أخذ الطلب
   - `start(taskId, location?)` - بدء التنفيذ
   - `complete(taskId, data)` - إكمال
   - `cancel(taskId, reason?)` - إلغاء
   - `validateTransition(fromStatus, toStatus)` - التحقق من صحة الانتقال

---

### **Phase 4: HTTP Layer (المسارات)**

**الملفات:**
1. ✅ `controller/TaskController.ts` - جميع الـ endpoints
2. ✅ `routes/index.ts` - توجيه الطلبات
3. ✅ تحديث `app.ts` - تسجيل الوحدة

---

## 🔧 ملاحظات تقنية مهمة

### 1. **Enum Values من Prisma Schema**
```typescript
// استخدم القيم الدقيقة من schema:
TaskType: "DELIVERY" | "STORE_TASK" | "GENERAL"
TaskStatus: "PENDING" | "ASSIGNED" | "PICKED_UP" |
            "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "FAILED"
TaskPriority: "LOW" | "NORMAL" | "HIGH" | "URGENT"
```

### 2. **DateTime Format**
```typescript
// جميع الأوقات بصيغة ISO 8601
scheduledAt: "2026-03-26T14:30:00Z"
```

### 3. **Decimal للمبالغ المالية**
```typescript
// استخدم Decimal دائماً للمبالغ المالية
amountToCollect: new Decimal(150.50)
```

### 4. **Status Transition Rules**

```typescript
// انتقالات صحيحة:
PENDING → ASSIGNED
ASSIGNED → PICKED_UP
PICKED_UP → IN_PROGRESS
IN_PROGRESS → COMPLETED
IN_PROGRESS → FAILED

// أي حالة (ما عدا النهائية) → CANCELLED
// القاعدة: لا يمكن تعديل المهام المكتملة/الملغاة
```

### 5. **Permissions التي قد تحتاج تحقق**
```
- إنشاء مهمة: ADMIN أو من له صلاحية TASKS
- تكليف مهمة: ADMIN أو DELIVERY_SUPERVISOR
- إكمال مهمة: الموظف المكلف فقط + من أنشأها
- إلغاء مهمة: من أنشأها أو ADMIN
```

### 6. **Input Validation Layer**
```
Zod Schemas + Database Check + Business Logic
1. Schema Validation (Zod)
2. Resource Existence (User, Customer)
3. Business Rules (Status transition, permissions)
```

---

## ✅ معايير القبول

### بعد تطبيق Phase 1 (Infrastructure):
- [ ] جميع الـ interfaces محددة
- [ ] جميع الـ DTOs والـ schemas موجودة
- [ ] Custom Errors معرفة

### بعد تطبيق Phase 2 (Data Layer):
- [ ] Repository methods كاملة
- [ ] Queries تعمل بدون أخطاء
- [ ] Filtering والـ pagination يعملان

### بعد تطبيق Phase 3 (Business Logic):
- [ ] جميع الخدمات تعمل
- [ ] Status transitions صحيحة
- [ ] Error handling شامل

### بعد تطبيق Phase 4 (HTTP Layer):
- [ ] جميع الـ endpoints تستجيب
- [ ] HTTP Status codes صحيحة
- [ ] Response format متسق

---

## 🧪 خطة الاختبار (مستقبلية)

### Unit Tests:
- [ ] Status validation logic
- [ ] Task creation with various inputs
- [ ] Status transitions

### Integration Tests:
- [ ] POST /api/tasks - Create
- [ ] GET /api/tasks - List
- [ ] POST /api/tasks/:id/assign - Assign
- [ ] POST /api/tasks/:id/complete - Complete
- [ ] Status history tracking

### Edge Cases:
- [ ] Duplicate assignment
- [ ] Invalid status transition
- [ ] Missing required fields
- [ ] Invalid user/customer references
- [ ] Amount collection validation

---

## 📝 ملاحظات إضافية

### للمستقبل (Phase 2):
- [ ] Firebase Push Notifications عند تغيير الحالة
- [ ] Google Maps Integration للموقع
- [ ] Photo Upload للإثبات
- [ ] Real-time tracking (WebSocket)
- [ ] WhatsApp Integration لإشعار العملاء
- [ ] Integration مع Sales لجمع المدفوعات

### أفضل الممارسات:
- استخدم Soft Delete (deletedAt) للمهام الملغاة
- سجل جميع التغييرات في TaskStatusHistory
- تحقق من الصلاحيات قبل كل عملية
- استخدم transactions للعمليات المعقدة
- اختبر جميع انتقالات الحالة

---

## 🎯 الخلاصة

**الهدف:** بناء نظام متكامل لإدارة المهمات بـ **12 endpoint** يغطي:
- ✅ CRUD أساسي (3 endpoints)
- ✅ إدارة الحالات (5 endpoints)
- ✅ الاستعلامات المتقدمة (4 endpoints)

**المتطلبات:**
- 40-60 ساعة تطوير (تقديراً)
- 5 ملفات repository/service
- 250+ سطر من الكود الأساسي

**النتيجة المتوقعة:**
- نظام محترف يدعم جميع حالات الاستخدام
- سهل التوسيع والصيانة
- جاهز للإنتاج والتطبيقات الذكية

---

*آخر تحديث: 2026-03-26*
*الحالة: ✅ جاهز للتنفيذ*
