# 🔗 Shifts & Sales/Expenses Integration Plan

**Date:** 26/03/2026
**Status:** 📋 Planning Phase
**Scope:** Integration of Shift tracking with Sales & Expenses modules

---

## 📌 Overview

This integration links shifts (cashier sessions) with sales and expenses to ensure:
- ✅ **Accurate cash tracking** - Every sale tied to a specific shift
- ✅ **Shift accountability** - Prevents inconsistencies and improves audit trails
- ✅ **Optional shift expenses** - Expenses can be shift-related or general
- ✅ **Real-time reconciliation** - Match actual vs expected cash per shift

---

## 🎯 Requirements Summary

### Sales Integration (MANDATORY)
- **Rule:** A sale MUST be linked to an active (OPEN) shift
- **Behavior:** Automatically link to current user's open shift
- **Validation:** Fail if no open shift exists for user
- **Impact:** Cannot create a sale without an active shift

### Expenses Integration (OPTIONAL)
- **Rule:** Expenses CAN be linked to current open shift if one exists
- **Behavior:** Automatically link to current user's open shift IF exists, otherwise NULL
- **Validation:** No failure if no open shift - remains general expense
- **Impact:** Seamless linking without blocking operations

---

## 🏗️ Architecture Changes

### Current State
```
Sales Module          Expenses Module       Shifts Module
├── Controller         ├── Controller       ├── Controller
├── Service            ├── Service          ├── Service
├── Repository         └── Repository       └── Repository
└── DTO

(Loosely coupled - shiftId optional in both)
```

### Target State
```
Sales Module          Expenses Module       Shifts Module
├── Controller         ├── Controller       ├── Controller
│   └─> ShiftService  │   └─> ShiftService │   └── Service
├── Service            ├── Service          ├── Repository
│   └─> ShiftService  │   └─> ShiftService └── DTO
├── Repository         └── Repository
└── DTO (shiftId req)   DTO (shiftId optional)

(Tightly integrated via ShiftService dependency injection)
```

---

## 📝 Detailed Implementation Steps

### Phase 1: Sales Module Integration

#### 1.1 Update Sales DTO - Make shiftId Required
**File:** `server/src/modules/sales/dto/sale.dto.ts`
```typescript
// CHANGE FROM:
shiftId: z.string().uuid().optional().nullable(),

// CHANGE TO:
shiftId: z.string().uuid('معرف الوردية مطلوب'),  // Required
```

#### 1.2 Update Sales Interfaces
**File:** `server/src/modules/sales/interfaces/ISale.ts`
```typescript
// CHANGE FROM:
shiftId?: string | null;

// CHANGE TO:
shiftId: string;  // Required, non-nullable
```

**File:** `server/src/modules/sales/interfaces/ISaleService.ts`
```typescript
// Add method to ShiftService injection requirement
// (ShiftService will be injected into SaleService)
```

#### 1.3 Update Sales Service
**File:** `server/src/modules/sales/service/SaleService.ts`
```typescript
// ADD new exception class
class NoActiveShiftError extends Error {
  constructor(userId: string) {
    super(`لا توجد وردية مفتوحة للمستخدم ${userId}`);
    this.name = 'NoActiveShiftError';
  }
}

// MODIFY class constructor to accept ShiftService
export class SaleService implements ISaleService {
  constructor(
    private readonly repository: ISaleRepository,
    private readonly shiftService: IShiftService,  // ADD THIS
    private readonly prisma: PrismaClient         // ADD THIS
  ) {}

  async createSale(data: ICreateSaleData, userId: string): Promise<ISale> {
    // ADD: Validate shift exists and is open
    const shift = await this.shiftService.getCurrentShift(userId);
    if (!shift) {
      throw new NoActiveShiftError(userId);
    }

    // MODIFY: Force shiftId to current shift
    data.shiftId = shift.id;

    // ... rest of existing validation
    return this.repository.create(data);
  }
}
```

#### 1.4 Update Sales Controller
**File:** `server/src/modules/sales/controller/SaleController.ts`
```typescript
export class SaleController {
  constructor(
    private readonly saleService: ISaleService,
    private readonly shiftService: IShiftService  // ADD THIS
  ) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // MODIFY: Extract userId from JWT token
      const userId = req.user?.userId;  // Assuming auth middleware adds this
      if (!userId) {
        throw new UnauthorizedException('معرف المستخدم مطلوب');
      }

      const validation = createSaleSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // MODIFY: Pass userId to service
      const sale = await this.saleService.createSale(validation.data, userId);
      const response = SaleWithItemsResponseDto.fromEntity(sale);
      res.status(HTTP_STATUS.CREATED).json(
        ResponseDto.success(response, 'تم إنشاء المبيعة بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };
}
```

#### 1.5 Update Error Handler
**File:** `server/src/shared/middleware/errorHandler.ts`
```typescript
// ADD mapping for NoActiveShiftError
if (error.name === 'NoActiveShiftError') {
  statusCode = 409;  // Conflict - user needs to open shift first
  errorCode = 'NO_ACTIVE_SHIFT';
}
```

---

### Phase 2: Expenses Module Integration

#### 2.1 Update Expenses Controller
**File:** `server/src/modules/expenses/controller/ExpenseController.ts`
```typescript
export class ExpenseController {
  constructor(
    private readonly expenseService: IExpenseService,
    private readonly shiftService: IShiftService  // ADD THIS
  ) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // MODIFY: Extract userId from JWT token
      const userId = req.user?.userId;

      const validation = createExpenseSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // ADD: Auto-link to current shift if exists
      const currentShift = await this.shiftService.getCurrentShift(userId);
      if (currentShift && !req.body.shiftId) {
        validation.data.shiftId = currentShift.id;  // Auto-link only if not provided
      }

      const expense = await this.expenseService.createExpense(validation.data);
      const response = ExpenseResponseDto.fromEntity(expense);
      res.status(HTTP_STATUS.CREATED).json(
        ResponseDto.success(response, 'تم إنشاء المصروف بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };
}
```

#### 2.2 Expenses Service - No Changes Needed
- ✅ Already accepts optional shiftId
- ✅ Service layer doesn't need to know about shift auto-linking
- ✅ Controller handles the logic

---

### Phase 3: Dependency Injection Setup

#### 3.1 Update app.ts
**File:** `server/src/app.ts`
```typescript
// MODIFY initialization of Sales module
const shiftRepository = new ShiftRepository(prisma);
const shiftService = new ShiftService(shiftRepository, prisma);

const saleRepository = new SaleRepository(prisma);
const saleService = new SaleService(saleRepository, shiftService, prisma);  // ADD shiftService
const saleController = new SaleController(saleService, shiftService);      // ADD shiftService

// MODIFY initialization of Expenses module
const expenseRepository = new ExpenseRepository(prisma);
const expenseService = new ExpenseService(expenseRepository);
const expenseController = new ExpenseController(expenseService, shiftService);  // ADD shiftService
```

---

## 🧪 Testing Strategy

### Sales Integration Tests
```bash
# Test 1: Create sale WITHOUT open shift → Should fail (409)
POST /api/sales
Response: 409 Conflict - "لا توجد وردية مفتوحة"

# Test 2: Open shift, then create sale → Should succeed (201)
POST /api/shifts (open shift)
POST /api/sales (create sale)
Response: 201 Created - Sale linked to shift

# Test 3: Close shift, try to create sale → Should fail (409)
POST /api/shifts/:id/close
POST /api/sales
Response: 409 Conflict - "لا توجد وردية مفتوحة"
```

### Expenses Integration Tests
```bash
# Test 1: Create expense WITHOUT open shift → Should succeed (201)
POST /api/expenses
Response: 201 Created - shiftId: null

# Test 2: Open shift, create expense → Should succeed (201) - Auto-linked
POST /api/shifts (open shift)
POST /api/expenses
Response: 201 Created - shiftId: <shift_id> (auto-linked)

# Test 3: Create expense WITH explicit shiftId → Should use provided value
POST /api/expenses (with shiftId in body)
Response: 201 Created - shiftId: <provided_value>
```

---

## 📊 Impact Analysis

### Files Modified
| File | Impact | Risk |
|------|--------|------|
| `sales/dto/sale.dto.ts` | DTO schema change | Low - only adds required field |
| `sales/interfaces/ISale.ts` | Interface change | Low - signature update |
| `sales/interfaces/ISaleService.ts` | Service interface | Low - already handled by impl |
| `sales/service/SaleService.ts` | Major logic change | Medium - adds ShiftService dep |
| `sales/controller/SaleController.ts` | Constructor change | Medium - new dependency |
| `expenses/controller/ExpenseController.ts` | Constructor change | Low - optional linking |
| `shared/middleware/errorHandler.ts` | Add error mapping | Low - new error case |
| `app.ts` | Dependency injection | Medium - wiring changes |

### Breaking Changes
- ✅ **Sales API:** shiftId now MANDATORY in request
  - Existing clients must open shift before creating sales
  - Recommended: Update API documentation

- ✅ **Expenses API:** No breaking changes
  - Backward compatible - shiftId still optional
  - Auto-linking is transparent to clients

### Migration Strategy
```
For existing integrations:
1. API clients must call: POST /api/shifts (open shift)
2. Then create sales/expenses normally
3. Transactions are now accountable to shifts
```

---

## 🔐 Security Considerations

### User Id Binding
- ✅ **Sales:** User can only create sales for their own open shift
- ✅ **Expenses:** User can only auto-link to their own open shift
- ✅ **Authorization:** JWT token provides userId context

### Shift Ownership
- ✅ No user can create sales for another user's shift
- ✅ Users can only see sales/expenses from their shifts
- ✅ Admin can see all shifts and their transactions

---

## 🚀 Rollout Plan

### Phase 1: Development & Testing
- [ ] Implement all 3 phases (days 1-2)
- [ ] Create comprehensive test suite (day 2)
- [ ] Manual verification (day 2-3)

### Phase 2: Testing & QA
- [ ] Run full test suite
- [ ] TypeScript build validation
- [ ] Integration tests with all modules

### Phase 3: Documentation & Migration
- [ ] Update API documentation
- [ ] Document breaking changes
- [ ] Create migration guide for clients

### Phase 4: Deployment
- [ ] Deploy to staging
- [ ] 24-hour monitoring
- [ ] Deploy to production
- [ ] Update clients about requirement change

---

## 📋 Rollback Plan

If issues occur during rollout:

1. **Immediate rollback (< 30 minutes):**
   - Revert `sales/dto/sale.dto.ts` to make shiftId optional
   - Revert `sales/interfaces/ISale.ts`
   - Restore previous app.ts

2. **Safe state:**
   - Sales created without shift can be manually linked later
   - Expenses unaffected (already optional)
   - No data loss

3. **Testing before re-attempt:**
   - Identify root cause
   - Additional testing
   - Slower implementation

---

## ✅ Acceptance Criteria

### Sales Module
- [ ] shiftId is mandatory in API
- [ ] Sales auto-link to current open shift
- [ ] Fails (409) if no open shift exists
- [ ] Returns correct HTTP status codes
- [ ] Error messages in Arabic
- [ ] All existing sales functionality preserved

### Expenses Module
- [ ] shiftId remains optional
- [ ] Auto-links to current open shift IF exists
- [ ] Allows creation without shift
- [ ] Returns correct HTTP status codes
- [ ] No breaking changes to existing API

### Integration
- [ ] ShiftService properly injected
- [ ] Error handler maps new exceptions
- [ ] TypeScript compiles with zero errors
- [ ] All 16 existing shift tests still pass
- [ ] New integration tests all pass

---

## 📞 Next Steps

1. **Review & Approval:** User reviews this plan
2. **Feedback:** User provides modifications (if any)
3. **Implementation:** Execute phases 1-3
4. **Testing:** Run comprehensive test suite
5. **Documentation:** Update API docs
6. **Deployment:** Roll out to production

---

## 🎯 Success Metrics

- ✅ **Code Quality:** Zero TypeScript errors
- ✅ **Test Coverage:** 100% of new integration tests pass
- ✅ **Backward Compatibility:** Expenses API fully backward compatible
- ✅ **Documentation:** Updated for breaking changes
- ✅ **Performance:** No regression in response times (< 2ms additional latency from shift lookup)

---

**Status:** ⏳ Awaiting user approval to proceed with implementation

