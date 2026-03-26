/**
 * Expense Not Found Error
 */
export class ExpenseNotFoundError extends Error {
  constructor(id: string) {
    super(`المصروف برقم ${id} غير موجود`);
    this.name = 'ExpenseNotFoundError';
  }
}

/**
 * Invalid Expense Status Error
 */
export class InvalidExpenseStatusError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidExpenseStatusError';
  }
}

/**
 * Expense Already Paid Error
 */
export class ExpenseAlreadyPaidError extends Error {
  constructor(id: string) {
    super(`المصروف ${id} مدفوع بالفعل`);
    this.name = 'ExpenseAlreadyPaidError';
  }
}

/**
 * Expense Already Cancelled Error
 */
export class ExpenseAlreadyCancelledError extends Error {
  constructor(id: string) {
    super(`المصروف ${id} ملغي بالفعل`);
    this.name = 'ExpenseAlreadyCancelledError';
  }
}

/**
 * Invalid Expense Amount Error
 */
export class InvalidExpenseAmountError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidExpenseAmountError';
  }
}

/**
 * Supplier Not Found Error
 */
export class SupplierNotFoundError extends Error {
  constructor(id: string) {
    super(`المورد برقم ${id} غير موجود`);
    this.name = 'SupplierNotFoundError';
  }
}

/**
 * Purchase Order Not Found Error
 */
export class PurchaseOrderNotFoundError extends Error {
  constructor(id: string) {
    super(`أمر الشراء برقم ${id} غير موجود`);
    this.name = 'PurchaseOrderNotFoundError';
  }
}

/**
 * Shift Not Found Error
 */
export class ShiftNotFoundError extends Error {
  constructor(id: string) {
    super(`الوردية برقم ${id} غير موجودة`);
    this.name = 'ShiftNotFoundError';
  }
}

/**
 * Invalid Expense Category Error
 */
export class InvalidExpenseCategoryError extends Error {
  constructor(category: string) {
    super(`فئة المصروف ${category} غير صحيحة`);
    this.name = 'InvalidExpenseCategoryError';
  }
}
