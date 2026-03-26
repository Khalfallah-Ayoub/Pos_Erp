# ✅ Tasks & Deliveries Module - Quick Reference & Implementation Checklist

**التاريخ:** 2026-03-26
**الحالة:** ✅ جاهز للبدء الفوري

---

## 🎯 Executive Summary

### What We're Building
نظام متكامل لإدارة **المهمات** و**التوصيلات** مع:
- 12 API endpoint مع جميع العمليات الأساسية
- تتبع حالة المهام من الإنشاء حتى الإكمال
- جمع المدفوعات عند التوصيل (COD)
- سجل تاريخي شامل لجميع التغييرات
- دعم المزامنة Offline والعمل بدون إنترنت

### Key Features
- ✅ CRUD أساسي (إنشاء، قراءة، تحديث، حذف)
- ✅ 5 حالات انتقالية مختلفة
- ✅ إسناد المهام للموظفين
- ✅ تتبع الموقع الجغرافي
- ✅ جمع المدفوعات النقدية
- ✅ إثبات التوصيل (صور)
- ✅ سجل كامل للتحديثات

---

## 📚 Documentation Files

لقد تم إنشاء 3 ملفات توثيق شاملة:

| الملف | الوصف |
|------|-------|
| **TASKS_DELIVERIES_PLAN.md** | ✅ خطة التنفيذ الشاملة (12 endpoint، 4 phases) |
| **TASKS_DATABASE_REFERENCE.md** | ✅ مرجع قاعدة البيانات + Relationships |
| هذا الملف | ✅ Quick Reference + Checklist |

---

## 🚀 Quick Start - Implementation Path

### Step 1: Understand the Structure (15 min)
```
قراءة سريعة:
1. Database Schema (Prisma lines 877-953)
2. Enum Values (TaskType, TaskStatus, TaskPriority)
3. Entity Relationships (User ← Task → Customer)
```

### Step 2: Create Infrastructure (30 min)
```
الملفات:
1. interfaces/ITask.ts
2. interfaces/ITaskService.ts
3. interfaces/ITaskRepository.ts
4. dto/task.dto.ts (Zod schemas)
5. dto/response.dto.ts
6. errors/*.ts (custom errors)
```

### Step 3: Implement Repository Layer (45 min)
```
Methods:
- create(), findById(), findAll()
- updateStatus(), update()
- findPending(), findByAssignedUser()
- findDeliveries(), findByCustomer()
+ TaskStatusHistoryRepository
```

### Step 4: Implement Service Layer (60 min)
```
TaskService:
- All CRUD operations
- Input validation
- Error handling

TaskStatusService:
- assign(), pickUp(), start()
- complete(), cancel()
- Status validation
```

### Step 5: Implement Controller & Routes (45 min)
```
TaskController:
- 12 endpoints (create, getAll, getById, assign, etc.)
- HTTP status codes
- Error responses

Routes:
- createTaskRoutes factory
- Update app.ts
```

### Total Estimated Time: 3-4 hours

---

## 📋 Endpoints Summary

### Quick Reference Card

```
┌─────────────────────────────────────────────────────────────┐
│              Task Management API Endpoints                  │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│ CRUD OPERATIONS (3)                                         │
│ ├─ POST   /api/tasks              → Create Task            │
│ ├─ GET    /api/tasks              → List Tasks             │
│ └─ GET    /api/tasks/:id          → Get Task Details       │
│                                                              │
│ STATUS MANAGEMENT (5)                                       │
│ ├─ POST   /api/tasks/:id/assign   → Assign Task            │
│ ├─ POST   /api/tasks/:id/pick-up  → Pick Off Task          │
│ ├─ POST   /api/tasks/:id/start    → Start Task             │
│ ├─ POST   /api/tasks/:id/complete → Complete Task          │
│ └─ POST   /api/tasks/:id/cancel   → Cancel Task            │
│                                                              │
│ QUERIES (4)                                                 │
│ ├─ GET    /api/tasks/pending          → Pending Tasks      │
│ ├─ GET    /api/tasks/assigned-to/:uid → User's Tasks       │
│ ├─ GET    /api/tasks/delivery         → Delivery Tasks     │
│ └─ GET    /api/tasks/by-customer/:cid → Customer Tasks     │
│                                                              │
│ HISTORY (1)                                                 │
│ └─ GET    /api/tasks/:id/status-history → Status History   │
│                                                              │
│ TOTAL: 13 endpoints                                         │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## 🗂️ File Structure

```
/server/src/modules/tasks/
├── controller/
│   ├── TaskController.ts
│   └── index.ts
├── service/
│   ├── TaskService.ts
│   ├── TaskStatusService.ts
│   └── index.ts
├── repository/
│   ├── TaskRepository.ts
│   ├── TaskStatusHistoryRepository.ts
│   └── index.ts
├── dto/
│   ├── task.dto.ts
│   ├── response.dto.ts
│   └── index.ts
├── interfaces/
│   ├── ITask.ts
│   ├── ITaskService.ts
│   ├── ITaskRepository.ts
│   └── index.ts
├── routes/
│   └── index.ts
├── errors/
│   ├── TaskNotFoundError.ts
│   ├── InvalidStatusTransitionError.ts
│   ├── InvalidAssignmentError.ts
│   └── index.ts
└── index.ts

Total: 20+ files
Estimated Lines: 3000+ LOC
```

---

## 🔑 Critical Values - Copy & Paste

### Exact Enum Values (from Prisma Schema)

```typescript
// TaskType - Line 848 of schema.prisma
TaskType {
  DELIVERY      = "DELIVERY"
  STORE_TASK    = "STORE_TASK"
  GENERAL       = "GENERAL"
}

// TaskStatus - Line 856
TaskStatus {
  PENDING       = "PENDING"
  ASSIGNED      = "ASSIGNED"
  PICKED_UP     = "PICKED_UP"
  IN_PROGRESS   = "IN_PROGRESS"
  COMPLETED     = "COMPLETED"
  CANCELLED     = "CANCELLED"
  FAILED        = "FAILED"
}

// TaskPriority - Line 868
TaskPriority {
  LOW           = "LOW"
  NORMAL        = "NORMAL"
  HIGH          = "HIGH"
  URGENT        = "URGENT"
}

// PaymentMethod - Line 307 (shared)
PaymentMethod {
  CASH          = "CASH"
  DEFERRED      = "DEFERRED"
  MIXED         = "MIXED"
  CARD          = "CARD"
  TRANSFER      = "TRANSFER"
}
```

### Prisma Schema Locations

```
Model Task: Lines 877-936
  - 26 fields
  - 2 relations to User
  - 1 relation to Customer
  - 1 relation to TaskStatusHistory[]

Model TaskStatusHistory: Lines 939-953
  - 6 fields
  - 1 relation to Task

Enums:
  - TaskType: Line 848
  - TaskStatus: Line 856
  - TaskPriority: Line 868
```

---

## ✅ Implementation Checklist

### Phase 1: Infrastructure ✓

- [ ] Create `/modules/tasks/interfaces/ITask.ts`
- [ ] Create `/modules/tasks/interfaces/ITaskService.ts`
- [ ] Create `/modules/tasks/interfaces/ITaskRepository.ts`
- [ ] Create `/modules/tasks/dto/task.dto.ts` with Zod schemas
- [ ] Create `/modules/tasks/dto/response.dto.ts`
- [ ] Create error classes in `/modules/tasks/errors/`

### Phase 2: Repository Layer ✓

- [ ] Create `TaskRepository` with methods:
  - [ ] `create(data): Promise<Task>`
  - [ ] `findById(id): Promise<Task | null>`
  - [ ] `findAll(options): Promise<Task[]>`
  - [ ] `findPending(): Promise<Task[]>`
  - [ ] `findByAssignedUser(userId): Promise<Task[]>`
  - [ ] `findDeliveries(): Promise<Task[]>`
  - [ ] `findByCustomer(customerId): Promise<Task[]>`
  - [ ] `update(id, data): Promise<Task>`
  - [ ] `updateStatus(id, newStatus): Promise<Task>`
  - [ ] `delete(id): Promise<void>`

- [ ] Create `TaskStatusHistoryRepository` with methods:
  - [ ] `create(taskId, from, to, note): Promise<History>`
  - [ ] `findByTaskId(taskId): Promise<History[]>`

### Phase 3: Service Layer ✓

- [ ] Create `TaskService`:
  - [ ] `createTask(data): Promise<Task>`
  - [ ] `getTaskById(id): Promise<Task>`
  - [ ] `getAllTasks(options): Promise<Task[]>`
  - [ ] `getPendingTasks(): Promise<Task[]>`
  - [ ] `getTasksByAssignedUser(userId): Promise<Task[]>`
  - [ ] `getDeliveryTasks(): Promise<Task[]>`
  - [ ] `updateTask(id, data): Promise<Task>`
  - [ ] `deleteTask(id): Promise<void>`
  - [ ] Error handling for custom exceptions

- [ ] Create `TaskStatusService`:
  - [ ] `assignTask(taskId, userId, note?): Promise<Task>`
  - [ ] `pickUpTask(taskId, note?): Promise<Task>`
  - [ ] `startTask(taskId, location?): Promise<Task>`
  - [ ] `completeTask(taskId, data): Promise<Task>`
  - [ ] `cancelTask(taskId, reason?): Promise<Task>`
  - [ ] `validateStatusTransition(from, to): boolean`

### Phase 4: Controller & Routes ✓

- [ ] Create `TaskController` with methods:
  - [ ] `create()` - POST /api/tasks
  - [ ] `getAllTasks()` - GET /api/tasks
  - [ ] `getTaskById()` - GET /api/tasks/:id
  - [ ] `assignTask()` - POST /api/tasks/:id/assign
  - [ ] `pickUpTask()` - POST /api/tasks/:id/pick-up
  - [ ] `startTask()` - POST /api/tasks/:id/start
  - [ ] `completeTask()` - POST /api/tasks/:id/complete
  - [ ] `cancelTask()` - POST /api/tasks/:id/cancel
  - [ ] `getPendingTasks()` - GET /api/tasks/pending
  - [ ] `getTasksByAssignedUser()` - GET /api/tasks/assigned-to/:userId
  - [ ] `getDeliveryTasks()` - GET /api/tasks/delivery
  - [ ] `getTasksByCustomer()` - GET /api/tasks/by-customer/:customerId
  - [ ] `getStatusHistory()` - GET /api/tasks/:id/status-history

- [ ] Create `createTaskRoutes()` factory function
  - [ ] Proper route ordering (queries before parameters)
  - [ ] Authentication middleware
  - [ ] Authorization checks

- [ ] Update `/src/app.ts`:
  - [ ] Import task dependencies
  - [ ] Initialize TaskRepository, TaskService, TaskController
  - [ ] Register routes: `app.use('/api/tasks', createTaskRoutes(...))`

---

## 🧪 Testing Checklist

### Unit Tests

- [ ] Test Zod schemas validation
- [ ] Test status transition logic
- [ ] Test authorization checks
- [ ] Test error handling

### Integration Tests

- [ ] POST /api/tasks - Create task
- [ ] GET /api/tasks - List with pagination
- [ ] GET /api/tasks/:id - Get details
- [ ] POST /api/tasks/:id/assign - Valid assignment
- [ ] POST /api/tasks/:id/assign - Invalid user (404)
- [ ] POST /api/tasks/:id/pick-up - Valid transition
- [ ] POST /api/tasks/:id/pick-up - Invalid transition
- [ ] POST /api/tasks/:id/start - Start task
- [ ] POST /api/tasks/:id/complete - With COD payment
- [ ] POST /api/tasks/:id/complete - Amount validation
- [ ] POST /api/tasks/:id/cancel - Cancel pending task
- [ ] GET /api/tasks/pending - Filter pending
- [ ] GET /api/tasks/assigned-to/:userId - User tasks
- [ ] GET /api/tasks/delivery - Delivery only
- [ ] GET /api/tasks/by-customer/:id - Customer tasks
- [ ] GET /api/tasks/:id/status-history - History tracking

### Edge Cases

- [ ] Duplicate assignment error
- [ ] Invalid status transition error
- [ ] Amount exceeds expected error
- [ ] Missing required fields error
- [ ] Non-existent user/customer error
- [ ] Deleted task (soft delete)

---

## 📊 HTTP Status Codes to Use

```
✅ Success:
  201 - POST successful (resource created)
  200 - GET/PUT successful

❌ Client Errors:
  400 - Validation error (Zod schema)
  401 - Unauthorized (not authenticated)
  403 - Forbidden (no permission)
  404 - Not found (resource doesn't exist)
  409 - Conflict (business logic error)
  422 - Unprocessable entity (business validation)

⚠️ Server Errors:
  500 - Internal server error
```

---

## 🔗 Dependencies & Imports

### Required Imports in TaskController

```typescript
import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException } from '../../../shared/exceptions/ValidationException';
import { createTaskSchema, assignTaskSchema, /* ... */ } from '../dto';
import { TaskResponseDto, StatusHistoryResponseDto } from '../dto/response.dto';
import { ITaskService } from '../interfaces';
import {
  TaskNotFoundError,
  InvalidStatusTransitionError,
  InvalidAssignmentError,
  CustomErrors...
} from '../errors';
```

### Required Imports in TaskRepository

```typescript
import { PrismaClient } from '@prisma/client';
import { Task, TaskStatusHistory } from '@prisma/client';
import { ITaskRepository } from '../interfaces';
```

### Required Imports in TaskService

```typescript
import { ITaskRepository } from '../interfaces';
import { ITaskService } from '../interfaces';
import { Task } from '@prisma/client';
import { TaskNotFoundError, /* ... */ } from '../errors';
import { Prisma } from '@prisma/client';
```

---

## 💡 Important Implementation Notes

### 1. Always use exact Enum values from Prisma
```typescript
// ✅ CORRECT
status: "PENDING"  // from Prisma enum

// ❌ WRONG
status: "pending"  // lowercase
status: "TASK_PENDING"  // wrong format
```

### 2. Status Transition Validation
```typescript
const validTransitions: Record<TaskStatus, TaskStatus[]> = {
  PENDING: ["ASSIGNED", "CANCELLED"],
  ASSIGNED: ["PICKED_UP", "CANCELLED"],
  PICKED_UP: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "FAILED", "CANCELLED"],
  COMPLETED: [],  // immutable
  CANCELLED: [],  // immutable
  FAILED: []      // immutable (or with special permission)
};

// Check in service before updating
if (!validTransitions[currentStatus]?.includes(newStatus)) {
  throw new InvalidStatusTransitionError(currentStatus, newStatus);
}
```

### 3. Soft Delete Pattern
```typescript
// Always filter soft-deleted records
WHERE deleted_at IS NULL

// When listing tasks:
prisma.task.findMany({
  where: {
    deletedAt: null,  // ← IMPORTANT!
    // other filters...
  }
});

// When deleting:
prisma.task.update({
  where: { id },
  data: { deletedAt: new Date() }  // NOT actual delete
});
```

### 4. Decimal for Money
```typescript
// ✅ CORRECT - Use Decimal
amountToCollect: new Decimal(250.50)

// ❌ WRONG - Plain float causes precision errors
amountToCollect: 250.50
```

### 5. Service Error Handling
```typescript
// Service methods should throw custom errors
// Controller catches and transforms to HTTP responses

throw new TaskNotFoundError(taskId);
throw new InvalidStatusTransitionError(from, to);
throw new InvalidAssignmentError("User not found");
```

### 6. Response DTO - Always transform entities
```typescript
// ✅ Use DTO for response
return TaskResponseDto.fromEntity(task);

// ❌ Don't send raw Prisma model
return task;  // exposes internal structure
```

---

## 🎯 Priority Order (if short on time)

1. **Critical (Must Have)**
   - [ ] Basic CRUD (create, list, getById)
   - [ ] Assign endpoint
   - [ ] Complete endpoint
   - [ ] Status history tracking

2. **High Priority**
   - [ ] All 5 status management endpoints
   - [ ] Query endpoints (pending, assigned, etc)
   - [ ] Proper error handling

3. **Nice to Have**
   - [ ] Advanced filters
   - [ ] Export functionality
   - [ ] Notifications integration

---

## 📞 Reference Points in Code

### Where to Find Existing Implementations

```
Similar Patterns:
✓ SaleController - /server/src/modules/sales/controller/
✓ ReturnController - /server/src/modules/returns/controller/
✓ CustomerService - /server/src/modules/customers/service/

Copy patterns from:
✓ Repository: StockRepository
✓ Service: CustomerService
✓ DTOs: SaleResponseDto, ReturnResponseDto
✓ Routes: createReturnRoutes (factory pattern)
```

### Error Handling Examples

```
Check: /server/src/shared/exceptions/
- ValidationException
- ResourceNotFoundException
- ApplicationException
- AuthException
```

---

## ✨ Final Checklist Before Submission

- [ ] All 12 endpoints working
- [ ] HTTP status codes correct
- [ ] Error messages in Arabic
- [ ] Response format consistent
- [ ] Soft delete working
- [ ] Status transitions validated
- [ ] Pagination working
- [ ] Filters working
- [ ] Status history tracking
- [ ] TypeScript compilation passes
- [ ] app.ts updated with routes
- [ ] No console.log() in production code
- [ ] Decimal used for money fields
- [ ] Proper enum values used
- [ ] Custom errors implemented

---

## 🚀 Ready to Start?

1. ✅ Read TASKS_DELIVERIES_PLAN.md (detailed plan)
2. ✅ Read TASKS_DATABASE_REFERENCE.md (database structure)
3. ✅ Read this file (quick reference)
4. ⏭️ BEGIN IMPLEMENTATION

**Estimated Time: 3-4 hours for complete implementation**

**Good luck! 💪**

---

*آخر تحديث: 2026-03-26*
*الحالة: ✅ جاهز للتنفيذ الفوري*
