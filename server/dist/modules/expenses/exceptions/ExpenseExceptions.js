"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvalidExpenseCategoryError = exports.ShiftNotFoundError = exports.PurchaseOrderNotFoundError = exports.SupplierNotFoundError = exports.InvalidExpenseAmountError = exports.ExpenseAlreadyCancelledError = exports.ExpenseAlreadyPaidError = exports.InvalidExpenseStatusError = exports.ExpenseNotFoundError = void 0;
/**
 * Expense Not Found Error
 */
class ExpenseNotFoundError extends Error {
    constructor(id) {
        super(`المصروف برقم ${id} غير موجود`);
        this.name = 'ExpenseNotFoundError';
    }
}
exports.ExpenseNotFoundError = ExpenseNotFoundError;
/**
 * Invalid Expense Status Error
 */
class InvalidExpenseStatusError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidExpenseStatusError';
    }
}
exports.InvalidExpenseStatusError = InvalidExpenseStatusError;
/**
 * Expense Already Paid Error
 */
class ExpenseAlreadyPaidError extends Error {
    constructor(id) {
        super(`المصروف ${id} مدفوع بالفعل`);
        this.name = 'ExpenseAlreadyPaidError';
    }
}
exports.ExpenseAlreadyPaidError = ExpenseAlreadyPaidError;
/**
 * Expense Already Cancelled Error
 */
class ExpenseAlreadyCancelledError extends Error {
    constructor(id) {
        super(`المصروف ${id} ملغي بالفعل`);
        this.name = 'ExpenseAlreadyCancelledError';
    }
}
exports.ExpenseAlreadyCancelledError = ExpenseAlreadyCancelledError;
/**
 * Invalid Expense Amount Error
 */
class InvalidExpenseAmountError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidExpenseAmountError';
    }
}
exports.InvalidExpenseAmountError = InvalidExpenseAmountError;
/**
 * Supplier Not Found Error
 */
class SupplierNotFoundError extends Error {
    constructor(id) {
        super(`المورد برقم ${id} غير موجود`);
        this.name = 'SupplierNotFoundError';
    }
}
exports.SupplierNotFoundError = SupplierNotFoundError;
/**
 * Purchase Order Not Found Error
 */
class PurchaseOrderNotFoundError extends Error {
    constructor(id) {
        super(`أمر الشراء برقم ${id} غير موجود`);
        this.name = 'PurchaseOrderNotFoundError';
    }
}
exports.PurchaseOrderNotFoundError = PurchaseOrderNotFoundError;
/**
 * Shift Not Found Error
 */
class ShiftNotFoundError extends Error {
    constructor(id) {
        super(`الوردية برقم ${id} غير موجودة`);
        this.name = 'ShiftNotFoundError';
    }
}
exports.ShiftNotFoundError = ShiftNotFoundError;
/**
 * Invalid Expense Category Error
 */
class InvalidExpenseCategoryError extends Error {
    constructor(category) {
        super(`فئة المصروف ${category} غير صحيحة`);
        this.name = 'InvalidExpenseCategoryError';
    }
}
exports.InvalidExpenseCategoryError = InvalidExpenseCategoryError;
//# sourceMappingURL=ExpenseExceptions.js.map