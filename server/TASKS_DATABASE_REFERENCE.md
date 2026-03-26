# 🗄️ Tasks & Deliveries Module - Database Reference

**التاريخ:** 2026-03-26

---

## 📊 Database Schema Analysis

### Task Table Structure

```sql
CREATE TABLE tasks (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Basic Info
  title            VARCHAR(200) NOT NULL,
  description      TEXT,
  type             VARCHAR(50) NOT NULL CHECK (type IN ('DELIVERY', 'STORE_TASK', 'GENERAL')),
  status           VARCHAR(50) NOT NULL DEFAULT 'PENDING'
                   CHECK (status IN ('PENDING', 'ASSIGNED', 'PICKED_UP', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FAILED')),
  priority         VARCHAR(50) NOT NULL DEFAULT 'NORMAL'
                   CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),

  -- Users
  created_by_id    UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  assigned_to_id   UUID REFERENCES users(id) ON DELETE SET NULL,

  -- Customer (for delivery tasks)
  customer_id      UUID REFERENCES customers(id) ON DELETE SET NULL,

  -- Location (for delivery)
  delivery_address VARCHAR(500),
  latitude         DECIMAL(10, 8),
  longitude        DECIMAL(11, 8),
  location_note    VARCHAR(200),

  -- Payment Info (for COD - Cash on Delivery)
  payment_method   VARCHAR(50) CHECK (payment_method IN ('CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER')),
  amount_to_collect DECIMAL(12, 2),
  amount_collected DECIMAL(12, 2),

  -- Dates
  scheduled_at     TIMESTAMP,
  picked_up_at     TIMESTAMP,
  completed_at     TIMESTAMP,

  -- Notes & Completion
  notes            TEXT,
  completion_note  TEXT,
  proof_image_urls TEXT[],

  -- Offline Sync
  local_id         VARCHAR(100),
  is_synced        BOOLEAN DEFAULT TRUE,
  synced_at        TIMESTAMP,

  -- Audit
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at       TIMESTAMP,

  -- Indexes for Performance
  INDEX idx_status (status),
  INDEX idx_assigned_to (assigned_to_id),
  INDEX idx_created_by (created_by_id),
  INDEX idx_customer (customer_id),
  INDEX idx_created_at (created_at),
  INDEX idx_scheduled_at (scheduled_at),
  INDEX idx_type (type),
  UNIQUE INDEX idx_type_status_created (type, status, created_at)
);
```

### TaskStatusHistory Table

```sql
CREATE TABLE task_status_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id     UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,

  from_status VARCHAR(50),
  to_status   VARCHAR(50) NOT NULL,
  note        TEXT,
  changed_by_id UUID,

  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_task_id (task_id),
  INDEX idx_created_at (created_at)
);
```

---

## 🔗 Entity Relationships

### Task Relationships

```
User (createdBy)
  ↑
  ├─ tasks.created_by_id → users.id (RESTRICT on delete)
  └─ "من أنشأ المهمة"

User (assignedTo)
  ↑
  ├─ tasks.assigned_to_id → users.id (SET NULL on delete)
  └─ "من مكلف بالمهمة"

Customer
  ↑
  ├─ tasks.customer_id → customers.id (SET NULL on delete)
  └─ "للتوصيلات"

TaskStatusHistory
  ↑
  ├─ task_status_history.task_id → tasks.id (CASCADE on delete)
  └─ "سجل التحديثات"
```

### Relationship Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        USERS                                │
├─────────────────────────────────────────────────────────────┤
│ id (UUID)                                                   │
│ fullName, role, status, fcmToken                           │
│ ... [other fields]                                          │
└──────────────┬──────────────────────────────────────────────┘
               │
    ┌──────────┴──────────┐
    │                     │
    ▼ (createdBy)        ▼ (assignedTo)
┌───────────────────────────────────────────┐
│              TASKS                        │
├───────────────────────────────────────────┤
│ id (UUID)                                 │
│ title, description                        │
│ type (DELIVERY/STORE_TASK/GENERAL)       │
│ status (PENDING/ASSIGNED/IN_PROGRESS...) │
│ priority (LOW/NORMAL/HIGH/URGENT)        │
│ created_by_id → users(id) [RESTRICT]    │
│ assigned_to_id → users(id) [SET NULL]   │
│ customer_id → customers(id) [SET NULL]  │
│ deliveryAddress, latitude, longitude     │
│ paymentMethod, amountToCollect           │
│ scheduledAt, pickedUpAt, completedAt    │
│ notes, completionNote, proofImageUrls   │
│ localId, isSynced, syncedAt             │
└───────────────┬───────────────────────────┘
                │
                ▼ (1:Many)
    ┌───────────────────────────────────┐
    │   TASK_STATUS_HISTORY             │
    ├───────────────────────────────────┤
    │ id (UUID)                         │
    │ task_id → tasks(id) [CASCADE]    │
    │ fromStatus, toStatus              │
    │ note, changedById                 │
    │ created_at                        │
    └───────────────────────────────────┘

┌──────────────────┐
│   CUSTOMERS      │
├──────────────────┤
│ id (UUID)        │
│ name, phone      │
│ address, city    │
│ latitude, long   │
│ ... [other]      │
└────────┬─────────┘
         │
         ▼ (assigned customers for delivery)
    [TASKS]
```

---

## 📌 Data Flow Examples

### Example 1: Creating a Delivery Task

```typescript
// Input Data
{
  title: "توصيل طلب لأحمد محمد",
  type: "DELIVERY",
  priority: "HIGH",
  customerId: "cust-123",
  deliveryAddress: "شارع النيل، الجيزة",
  latitude: "30.0000",
  longitude: "31.2000",
  locationNote: "الباب الأحمر - العمارة البيضاء",
  paymentMethod: "CASH",
  amountToCollect: 250.00,
  scheduledAt: "2026-03-26T16:00:00Z",
  notes: "الطلب بسيط جداً، توصيل عاجل"
}

// Database Flow:
1. Validate input with Zod schema
2. Check Customer exists (cust-123)
3. Check User (createdBy) exists
4. Create Task record with status = PENDING
5. Return TaskResponseDto

// Created Record:
Task {
  id: "task-001",
  title: "توصيل طلب لأحمد محمد",
  type: "DELIVERY",
  status: "PENDING",
  priority: "HIGH",
  created_by_id: "user-123",
  assigned_to_id: null,
  customer_id: "cust-123",
  delivery_address: "شارع النيل، الجيزة",
  latitude: 30.0000,
  longitude: 31.2000,
  location_note: "الباب الأحمر - العمارة البيضاء",
  payment_method: "CASH",
  amount_to_collect: 250.00,
  amount_collected: null,
  scheduled_at: "2026-03-26T16:00:00Z",
  picked_up_at: null,
  completed_at: null,
  notes: "الطلب بسيط جداً، توصيل عاجل",
  completion_note: null,
  proof_image_urls: [],
  created_at: "2026-03-26T10:00:00Z",
  updated_at: "2026-03-26T10:00:00Z"
}
```

### Example 2: Assigning a Task

```typescript
// Request
POST /api/tasks/task-001/assign
{
  assignedToId: "user-456",
  note: "أحسن موظف للتوصيلات السريعة"
}

// Transaction:
1. Get Task (task-001)
2. Verify it's in PENDING status
3. Verify User (user-456) exists
4. Update Task:
   - status: PENDING → ASSIGNED
   - assigned_to_id: user-456
5. Create TaskStatusHistory entry:
   {
     task_id: "task-001",
     from_status: "PENDING",
     to_status: "ASSIGNED",
     note: "Assigned to user-456",
     changed_by_id: "user-123" (current user)
   }
6. Send Notification to assigned user (future)

// Result:
{
  success: true,
  data: TaskResponseDto,
  message: "Task assigned successfully"
}
```

### Example 3: Completing a Task

```typescript
// Request
POST /api/tasks/task-001/complete
{
  completionNote: "تم التوصيل بنجاح في الموعد",
  amountCollected: 250.00,
  proofImageUrls: [
    "https://storage.com/proof1.jpg",
    "https://storage.com/proof2.jpg"
  ]
}

// Validations:
1. Task exists and status is IN_PROGRESS
2. amountCollected <= amountToCollect (for validation)
3. Assigned user equals current user (authorization)

// Transaction:
1. Update Task:
   - status: IN_PROGRESS → COMPLETED
   - completed_at: now()
   - completion_note: "تم التوصيل بنجاح في الموعد"
   - amount_collected: 250.00
   - proof_image_urls: [...]
2. Create TaskStatusHistory entry
3. Update Customer (future - add delivery count)
4. Send Notification to task creator

// Result:
{
  success: true,
  data: {
    id: "task-001",
    status: "COMPLETED",
    completedAt: "2026-03-26T16:30:00Z",
    amountCollected: 250.00
  }
}
```

---

## 📋 Enumeration Values

### TaskType
```
DELIVERY      = "توصيل"
STORE_TASK    = "مهمة المحل" (جرد، تنظيف، إلخ)
GENERAL       = "مهمة عامة"
```

### TaskStatus Flow

```
PENDING ──┐
          ├─→ ASSIGNED ──→ PICKED_UP ──→ IN_PROGRESS ──┬─→ COMPLETED
          │                                             │
          │                                             └─→ FAILED
          └──────────────────────────────────────────────→ CANCELLED
```

### TaskPriority
```
LOW       = 1 (منخفضة)
NORMAL    = 2 (عادية) [default]
HIGH      = 3 (عالية)
URGENT    = 4 (عاجلة)
```

### PaymentMethod
```
CASH      = دفع نقدي
DEFERRED  = تأجيل الدفع
MIXED     = جزء نقد + جزء مؤجل
CARD      = بطاقة ائتمان
TRANSFER  = تحويل بنكي
```

---

## 🔑 Foreign Keys & Constraints

### Primary Keys
- `tasks.id` - UUID, Primary Key
- `task_status_history.id` - UUID, Primary Key

### Foreign Keys

```
tasks.created_by_id → users.id
  • ON DELETE: RESTRICT (لا يمكن حذف مستخدم أنشأ مهام)
  • Reason: حفظ التتبع التاريخي

tasks.assigned_to_id → users.id
  • ON DELETE: SET NULL (إذا حُذف موظف)
  • Reason: المهمة تبقى لكن بدون إسناد

tasks.customer_id → customers.id
  • ON DELETE: SET NULL (إذا حُذف عميل)
  • Reason: المهام قد تكون لعملاء محذوفين

task_status_history.task_id → tasks.id
  • ON DELETE: CASCADE (حذف السجل إذا حُذفت المهمة)
  • Reason: السجل يخص المهمة فقط
```

---

## 🎯 Query Optimization

### Indexes Required

```sql
-- For filtering by status
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_type ON tasks(type);

-- For user lookups
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to_id);
CREATE INDEX idx_tasks_created_by ON tasks(created_by_id);

-- For customer tasks
CREATE INDEX idx_tasks_customer ON tasks(customer_id);

-- For date-based queries
CREATE INDEX idx_tasks_created_at ON tasks(created_at);
CREATE INDEX idx_tasks_scheduled_at ON tasks(scheduled_at);

-- For sync
CREATE INDEX idx_tasks_is_synced ON tasks(is_synced);

-- Composite indexes for complex queries
CREATE INDEX idx_tasks_status_assigned ON tasks(status, assigned_to_id);
CREATE INDEX idx_tasks_type_status_date ON tasks(type, status, created_at);

-- For status history
CREATE INDEX idx_status_history_task ON task_status_history(task_id);
CREATE INDEX idx_status_history_created ON task_status_history(created_at);
```

---

## 📊 Typical Queries

### Find Pending Tasks for Specific User
```sql
SELECT t.* FROM tasks t
WHERE t.status = 'PENDING'
AND t.type = 'DELIVERY'
ORDER BY t.priority DESC, t.created_at ASC
LIMIT 20;
```

### Find Tasks Assigned to User with Details
```sql
SELECT
  t.*,
  u.full_name as assigned_user,
  c.name as customer_name,
  COALESCE(t.amount_collected, 0) as collected
FROM tasks t
LEFT JOIN users u ON t.assigned_to_id = u.id
LEFT JOIN customers c ON t.customer_id = c.id
WHERE t.assigned_to_id = $1
AND t.status NOT IN ('COMPLETED', 'CANCELLED', 'FAILED')
ORDER BY t.priority DESC, t.scheduled_at ASC;
```

### Get Status History for Task
```sql
SELECT tsh.*, u.full_name as changed_by_name
FROM task_status_history tsh
LEFT JOIN users u ON tsh.changed_by_id = u.id
WHERE tsh.task_id = $1
ORDER BY tsh.created_at DESC;
```

### Find Overdue Tasks (scheduled time passed but not completed)
```sql
SELECT t.* FROM tasks t
WHERE t.scheduled_at < NOW()
AND t.status NOT IN ('COMPLETED', 'CANCELLED', 'FAILED')
ORDER BY t.scheduled_at ASC;
```

---

## 🧪 Data Integrity Rules

### Status Transition Rules

```
✓ Allowed Transitions:
  PENDING → ASSIGNED
  ASSIGNED → PICKED_UP
  PICKED_UP → IN_PROGRESS
  IN_PROGRESS → COMPLETED
  IN_PROGRESS → FAILED

  Any Status (except completed) → CANCELLED

✗ Not Allowed:
  COMPLETED → anything (immutable)
  CANCELLED → anything (immutable)
  FAILED → anything (without special permission)
  ASSIGNED → COMPLETED (must go through PICKED_UP, IN_PROGRESS)
```

### Business Rules

```
1. Task cannot be assigned twice:
   IF status == ASSIGNED AND assigned_to_id != null THEN error

2. Cannot collect more than expected:
   IF amount_collected > amount_to_collect THEN error

3. Must have consumer email/phone (for delivery):
   IF type == 'DELIVERY' AND customer.phone IS NULL THEN error

4. Scheduled time must be in future (or null):
   IF scheduled_at < now() THEN error (for new tasks)

5. Cannot be completed without amount for COD tasks:
   IF type == 'DELIVERY' AND payment_method == 'CASH'
     AND amount_to_collect NOT NULL
     AND amount_collected IS NULL THEN error
```

---

## 📱 Response Format Examples

### Task Response DTO

```json
{
  "id": "task-001",
  "title": "توصيل طلب لأحمد محمد",
  "description": "طلب يحتوي على 3 منتجات",
  "type": "DELIVERY",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "createdBy": {
    "id": "user-123",
    "fullName": "أحمد علي"
  },
  "assignedTo": {
    "id": "user-456",
    "fullName": "محمد خالد"
  },
  "customer": {
    "id": "cust-123",
    "name": "أحمد محمد",
    "phone": "+201001234567"
  },
  "deliveryAddress": "شارع النيل، الجيزة",
  "location": {
    "latitude": 30.0000,
    "longitude": 31.2000,
    "note": "الباب الأحمر"
  },
  "payment": {
    "method": "CASH",
    "amountToCollect": 250.00,
    "amountCollected": null
  },
  "dates": {
    "scheduledAt": "2026-03-26T16:00:00Z",
    "pickedUpAt": "2026-03-26T15:30:00Z",
    "completedAt": null
  },
  "notes": "الطلب بسيط جداً",
  "completionNote": null,
  "proofImages": [],
  "createdAt": "2026-03-26T10:00:00Z",
  "updatedAt": "2026-03-26T15:30:00Z"
}
```

---

*آخر تحديث: 2026-03-26*
