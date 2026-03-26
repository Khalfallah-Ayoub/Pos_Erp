# 📊 Shifts & Cashier Module - تحليل شامل

**التاريخ:** 26/03/2026
**الحالة:** 📋 مرحلة التحليل والتخطيط
**الإصدار:** Plan v1.0

---

## 📖 جدول المحتويات

1. [نظرة عامة](#نظرة-عامة)
2. [تحليل قاعدة البيانات](#تحليل-قاعدة-البيانات)
3. [متطلبات النظام](#متطلبات-النظام)
4. [خريطة العلاقات](#خريطة-العلاقات)
5. [تصميم الـ API](#تصميم-الـ-api)
6. [خطة التنفيذ](#خطة-التنفيذ)
7. [نقاط التكامل](#نقاط-التكامل)

---

## 🎯 نظرة عامة

### الهدف
تطوير نظام متكامل لإدارة الورديات والصناديق بما يضمن:
- ✅ فتح وإغلاق الورديات بنجاح
- ✅ تتبع حركات النقدية بدقة
- ✅ التحقق من التطابق (Reconciliation)
- ✅ ربط المبيعات والمصاريف بالورديات
- ✅ رصد الفروقات (Cash Discrepancies)
- ✅ دعم العمل Offline مع المزامنة

### المسؤوليات
- **Cashier (موظف الكاشير):** فتح بداية الوردية، تسجيل المبيعات، الإنفاقات
- **Manager (مدير المحل):** إغلاق الوردية، التحقق، الموافقة
- **Admin:** الإشراف على جميع الورديات، التقارير

---

## 🗄️ تحليل قاعدة البيانات

### جدول Shifts

```typescript
model Shift {
  // الهوية
  id: string (UUID)
  shiftNumber: string (UNIQUE) // APP-2026-03-26-001

  // المسؤولون
  openedById: string          // من فتح الوردية
  openedBy: User
  closedById: string | null   // من أغلق الوردية
  closedBy: User | null

  // حالة الوردية
  status: ShiftStatus         // OPEN | CLOSED | RECONCILED

  // النقدية
  openingCash: Decimal        // الرصيد الافتتاحي
  expectedCash: Decimal       // المتوقع (Opening + Sales - Expenses)
  actualCash: Decimal | null  // الفعلي (عند الإغلاق)
  cashDifference: Decimal | null // actualCash - expectedCash

  // الملخصات
  totalSales: Decimal         // إجمالي المبيعات
  totalRefunds: Decimal       // إجمالي المرتجعات
  totalExpenses: Decimal      // إجمالي المصاريف
  totalIn: Decimal            // إجمالي الداخل (نقدي + محفظة)
  totalOut: Decimal           // إجمالي الخارج (مصاريف + تحويلات)

  // التوقيتات
  openedAt: DateTime          // وقت الفتح
  closedAt: DateTime | null   // وقت الإغلاق
  notes: string | null        // ملاحظات

  // العلاقات
  sales: Sale[]              // المبيعات في هذه الوردية
  expenses: Expense[]        // المصاريف في هذه الوردية

  // المزامنة
  localId: string | null
  isSynced: boolean
  syncedAt: DateTime | null

  // الـ Timestamps
  createdAt: DateTime
  updatedAt: DateTime
  deletedAt: DateTime | null // Soft Delete

  // Indexes
  openedById, closedById, status, openedAt, isSynced
}
```

### الحقول المهمة

| الحقل | النوع | الملاحظات |
|------|------|-----------|
| `shiftNumber` | String | فريد ومرقم تلقائياً |
| `openingCash` | Decimal | الرصيد الافتتاحي (إلزامي) |
| `expectedCash` | Decimal | يُحسب تلقائياً عند الإنشاء |
| `actualCash` | Decimal | يُدخل عند الإغلاق |
| `cashDifference` | Decimal | للتحليل والتقارير |
| `status` | Enum | OPEN (تحديث سريع), CLOSED (نهائي), RECONCILED (موثق) |

---

## ✅ متطلبات النظام

### القيود والقواعد

#### 1. فتح الوردية (Opening Shift)
```
الشروط الواجب توفرها:
✅ لا يوجد وردية مفتوحة للمستخدم
✅ openingCash > 0
✅ openingCash <= maxAllowedCash (من الإعدادات)
✅ لا تزيد الوردية عن 8 ساعات (من الإعدادات)

النتائج:
→ إنشاء Shift جديد بـ status=OPEN
→ تعيين openedBy = current user
→ تعيين openedAt = current time
→ expectedCash = openingCash (بداية)
```

#### 2. تسجيل بيع (Sale Recording)
```
العلاقة:
→ Sale.shiftId = current open shift
→ يُحدّث Shift.totalSales += sale.total
→ يُحدّث Shift.totalIn (حسب payment method)

الحسابات:
✅ إذا كان cash: expectedCash += sale.paidAmount
✅ إذا كان deferred/mixed: تُضاف لـ debt
```

#### 3. تسجيل مصروف (Expense Recording)
```
العلاقة:
→ Expense.shiftId = current open shift
→ يُحدّث Shift.totalExpenses += expense.amount
→ يُحدّث Shift.totalOut += expense.amount
→ يُحدّث Shift.expectedCash -= expense.amount
```

#### 4. إغلاق الوردية (Closing Shift)
```
الشروط:
✅ وردية مفتوحة موجودة
✅ actualCash مُدخلة وصحيحة
✅ الفرق بين expectedCash و actualCash معقول

الحسابات:
→ cashDifference = actualCash - expectedCash
→ إذا |cashDifference| > threshold: تحذير (لكن لا منع)
→ تحديث status = CLOSED
→ تعيين closedBy = current user
→ تعيين closedAt = current time

النتائج:
→ بيانات الوردية نهائية
→ لا يمكن إضافة مبيعات/مصاريف
```

#### 5. المصالحة (Reconciliation)
```
العملية:
→ مراجعة بيانات الوردية المغلقة
→ التحقق من صحة الأرقام
→ توثيق الفرق (إن وجد)
→ تحديث status = RECONCILED

من لديه الصلاحية:
→ Manager+
→ Admin
```

---

## 🔗 خريطة العلاقات

```
┌─────────────────────────────────────────────────┐
│              SHIFT (الوردية)                    │
├─────────────────────────────────────────────────┤
│ id, shiftNumber, status                         │
│ openingCash, expectedCash, actualCash           │
│ totalSales, totalExpenses, totalIn, totalOut    │
└────────┬──────────────────────────────────────┬─┘
         │                                      │
         ├─→ User (openedBy)                   │
         │                                      │
         ├─→ User (closedBy)                   │
         │                                      │
         ├─→ Sale[] ←────────────┐              │
         │    (shiftId)          │              │
         │                       │              │
         ├─→ Expense[] ←─────────┤──────────────┤
         │    (shiftId)          │              │
         │                       │              │
         └─→ StockMovement[]←────┤──────────────┘
             (via sales/expenses)


Cash Flow Diagram:
┌─────────────────────────────────────────┐
│   OPENING CASH (رصيد افتتاحي)           │
├─────────────────────────────────────────┤
│ + Sales (Cash)          +1,200           │
│ + Debt Payments         +  300           │
│ - Expenses              -  500           │
│ - Cash Out              -  100           │
├─────────────────────────────────────────┤
│ = EXPECTED CASH         = 900            │
│ ≠ ACTUAL CASH (counted) = 920            │
│ = DIFFERENCE            = +20 (surplus)  │
└─────────────────────────────────────────┘
```

---

## 🔌 تصميم الـ API

### Endpoints (8 مجموع)

#### 1. CRUD Operations (4)

**① فتح وردية جديدة**
```http
POST /api/shifts
Content-Type: application/json
Authorization: Bearer {token}

Request:
{
  "openingCash": 5000,
  "notes": "بداية اليوم الأول"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "uuid",
    "shiftNumber": "APP-2026-03-26-001",
    "status": "OPEN",
    "openingCash": 5000,
    "expectedCash": 5000,
    "openedAt": "2026-03-26T08:00:00Z",
    "openedBy": { "id": "uuid", "fullName": "..." }
  }
}

Errors:
- 400: Invalid openingCash (negative, zero, exceeds limit)
- 409: Active shift already exists for user
- 422: Shift limit per day exceeded
```

**② الحصول على الوردية الحالية**
```http
GET /api/shifts/current
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "uuid",
    "shiftNumber": "APP-2026-03-26-001",
    "status": "OPEN",
    "openingCash": 5000,
    "totalSales": 1200,
    "totalExpenses": 500,
    "expectedCash": 5700,
    "salesCount": 8,
    "expensesCount": 2,
    "timeOpen": "02:45:30"  // 2 hours 45 minutes
  }
}

Errors:
- 404: No active shift found
```

**③ الحصول على وردية بـ ID**
```http
GET /api/shifts/{id}
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}

Errors:
- 404: Shift not found (or deleted)
```

**④ الحصول على جميع الورديات**
```http
GET /api/shifts?page=1&limit=10&status=CLOSED&date=2026-03-26
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "shifts": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 45,
      "totalPages": 5
    }
  }
}

Filters:
- status: OPEN, CLOSED, RECONCILED
- date: specific date
- userId: filter by opener
- dateRange: startDate, endDate
```

#### 2. Actions (3)

**⑤ إغلاق الوردية**
```http
POST /api/shifts/{id}/close
Content-Type: application/json
Authorization: Bearer {token}

Request:
{
  "actualCash": 5720,
  "notes": "فرق بسيط في التسجيل"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "CLOSED",
    "closedAt": "2026-03-26T16:45:00Z",
    "actualCash": 5720,
    "expectedCash": 5700,
    "cashDifference": 20,
    "discrepancyPercent": 0.35,
    "closedBy": { "id": "uuid", "fullName": "..." }
  }
}

Errors:
- 404: Shift not found
- 409: Shift already closed
- 422: Invalid actualCash (negative, zero)
```

**⑥ موافقة/تصحيح الوردية (Reconciliation)**
```http
POST /api/shifts/{id}/reconcile
Content-Type: application/json
Authorization: Bearer {token}

Request:
{
  "approvalNotes": "موثق ومراجع",
  "adjustmentReason": null  // optional
}

Response: 200 OK
{
  "success": true,
  "data": {
    "status": "RECONCILED",
    "reconciledAt": "2026-03-26T17:00:00Z",
    "reconciledBy": { ... }
  }
}

Errors:
- 404: Shift not found
- 409: Shift not closed
- 403: Insufficient permissions
```

**⑦ استرجاع الوردية (Reopen)**
```http
POST /api/shifts/{id}/reopen
Content-Type: application/json
Authorization: Bearer {token}

Request:
{
  "reason": "اكتشف خطأ في التسجيل"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "status": "OPEN",
    "reopenedAt": "2026-03-26T17:05:00Z"
  }
}

Conditions:
- يجب أن تكن الوردية CLOSED أو RECONCILED
- فقط أصحاب الصلاحية (Manager+)
- يجب كتابة سبب
```

#### 3. Reports & Analytics (1)

**⑧ ملخص الوردية (Summary Report)**
```http
GET /api/shifts/{id}/summary
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "shift": { ... },
    "summary": {
      "cashFlow": {
        "opening": 5000,
        "sales": 1200,
        "debtPayments": 300,
        "expenses": -500,
        "adjustments": 0,
        "expected": 5700,
        "actual": 5720,
        "difference": 20
      },
      "sales": {
        "count": 8,
        "totalAmount": 1200,
        "cashSales": 900,
        "deferredSales": 300,
        "refunds": 0
      },
      "expenses": {
        "count": 2,
        "totalAmount": 500,
        "byCategory": {
          "MAINTENANCE": 300,
          "TRANSPORT": 200
        }
      },
      "products": {
        "unitsSold": 45,
        "topProducts": [
          { "name": "...", "qty": 10, "revenue": 500 }
        ]
      },
      "performance": {
        "salesPerHour": 300,
        "avgTransactionValue": 150,
        "discountPercentage": 2.5
      }
    }
  }
}
```

---

## 📋 خطة التنفيذ

### Phase 1: Database & Schema Verification ✅
- [x] Review Shift model in Prisma schema
- [x] Verify all relationships (User, Sale, Expense)
- [x] Confirm indexes and constraints
- [x] Check for any missing fields

### Phase 2: Interface & DTO Design
- [ ] Create IShift interface
- [ ] Create IShiftService interface
- [ ] Create IShiftRepository interface
- [ ] Design Zod validation schemas
- [ ] Design response DTOs

### Phase 3: Error Handling
- [ ] Design custom exceptions
- [ ] Map errors to HTTP status codes

### Phase 4: Core Implementation
- [ ] ShiftRepository (data access)
- [ ] ShiftService (business logic)
- [ ] ShiftController (HTTP handlers)

### Phase 5: Routes & Integration
- [ ] Create route factory
- [ ] Register in app.ts
- [ ] Update error middleware

### Phase 6: Testing
- [ ] Create comprehensive test suite
- [ ] Test all 8 endpoints
- [ ] Test edge cases
- [ ] Verify data consistency
- [ ] Test cash reconciliation

---

## 🔌 نقاط التكامل

### Integration с Sales Module

```typescript
// When a sale is created:
1. Check if shift exists with status=OPEN
2. Link sale to shift: sale.shiftId = shift.id
3. Update shift totals:
   - shift.totalSales += sale.total
   - if (payment.CASH): shift.expectedCash += sale.paidAmount
   - if (payment.DEFERRED || MIXED): handle debt

// When a sale is cancelled:
1. Remove from shift totals
2. Revert expectedCash calculation
```

### Integration с Expenses Module

```typescript
// When an expense is created:
1. Check if shift exists
2. Link expense to shift: expense.shiftId = shift.id
3. Update shift totals:
   - shift.totalExpenses += expense.amount
   - shift.totalOut += expense.amount
   - shift.expectedCash -= expense.amount

// When an expense is cancelled:
1. Remove from shift totals
2. Revert expectedCash calculation
```

### Integration с Analytics Module

```typescript
// Daily Summary should include:
- shift.totalSales (by shift, by day)
- shift.totalExpenses (by category)
- shift.cashFlow (all variances)
- shift.discrepancies (anomalies)
```

---

## 🚫 تأثير على النظام الحالي

### لا تأثير مباشر على:
- ✅ Auth Module - لا تغييرات
- ✅ Products Module - لا تغييرات
- ✅ Customers Module - لا تغييرات
- ✅ Analytics Module - تحسينات فقط

### تغييرات مطلوبة:
1. **Sales Module**
   - يجب تحديث createSale() لإضافة shiftId تلقائياً
   - يجب تحديث shift totals عند إنشاء/إلغاء البيع

2. **Expenses Module**
   - يجب تحديث createExpense() لإضافة shiftId تلقائياً
   - يجب تحديث shift totals عند إنشاء/إلغاء المصروف

3. **Error Middleware**
   - إضافة معالجة ShiftNotFound (404)
   - إضافة معالجة ShiftAlreadyOpen/Closed (409 / 422)

---

## 📊 Statistics & Metrics

### Base Implementation
- **Files**: ~10 (interfaces, dto, repository, service, controller, routes, exceptions, tests)
- **Lines of Code**: ~1,500-2,000
- **Endpoints**: 8
- **Complexity**: Medium (calculations + state management)

### Time Estimate (with testing)
- Analysis & Design: ✅ Complete
- Implementation: ~4-6 hours
- Testing: ~2-3 hours
- Integration: ~1-2 hours
- **Total**: ~7-11 hours

---

## ✨ Quality Checklist

- [ ] TypeScript strict mode compliant
- [ ] All interfaces properly defined
- [ ] All DTOs with Zod validation
- [ ] All methods documented
- [ ] All errors handled
- [ ] All relationships tested
- [ ] Soft delete pattern applied
- [ ] Offline sync fields present
- [ ] Indexes optimized
- [ ] No circular dependencies
- [ ] 100% test coverage for core logic

---

## 🎯 Success Criteria

After implementation:
1. ✅ Can open shift with opening cash
2. ✅ Can view current active shift
3. ✅ Shift totals update automatically with sales/expenses
4. ✅ Can close shift and verify cash
5. ✅ Can reconcile closed shifts
6. ✅ Can reopen closed shifts (with reason)
7. ✅ Summary reports work correctly
8. ✅ All 8 endpoints return correct HTTP status codes
9. ✅ No impact on existing functionality
10. ✅ All tests pass (100%)

---

**Status:** 📋 Ready for Phase 2 Implementation
**Next Step:** Create interfaces and validation schemas

