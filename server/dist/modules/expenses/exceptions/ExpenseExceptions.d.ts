/**
 * Expense Not Found Error
 */
export declare class ExpenseNotFoundError extends Error {
    constructor(id: string);
}
/**
 * Invalid Expense Status Error
 */
export declare class InvalidExpenseStatusError extends Error {
    constructor(message: string);
}
/**
 * Expense Already Paid Error
 */
export declare class ExpenseAlreadyPaidError extends Error {
    constructor(id: string);
}
/**
 * Expense Already Cancelled Error
 */
export declare class ExpenseAlreadyCancelledError extends Error {
    constructor(id: string);
}
/**
 * Invalid Expense Amount Error
 */
export declare class InvalidExpenseAmountError extends Error {
    constructor(message: string);
}
/**
 * Supplier Not Found Error
 */
export declare class SupplierNotFoundError extends Error {
    constructor(id: string);
}
/**
 * Purchase Order Not Found Error
 */
export declare class PurchaseOrderNotFoundError extends Error {
    constructor(id: string);
}
/**
 * Shift Not Found Error
 */
export declare class ShiftNotFoundError extends Error {
    constructor(id: string);
}
/**
 * Invalid Expense Category Error
 */
export declare class InvalidExpenseCategoryError extends Error {
    constructor(category: string);
}
//# sourceMappingURL=ExpenseExceptions.d.ts.map