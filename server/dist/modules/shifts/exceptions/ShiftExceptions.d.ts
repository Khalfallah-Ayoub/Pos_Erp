/**
 * Shift Not Found Error
 */
export declare class ShiftNotFoundError extends Error {
    constructor(shiftId: string);
}
/**
 * Shift Already Open Error
 */
export declare class ShiftAlreadyOpenError extends Error {
    constructor(userId: string);
}
/**
 * No Active Shift Error
 */
export declare class NoActiveShiftError extends Error {
    constructor();
}
/**
 * Invalid Opening Cash Error
 */
export declare class InvalidOpeningCashError extends Error {
    constructor(reason: string);
}
/**
 * Invalid Actual Cash Error
 */
export declare class InvalidActualCashError extends Error {
    constructor(reason: string);
}
/**
 * Shift Already Closed Error
 */
export declare class ShiftAlreadyClosedError extends Error {
    constructor();
}
/**
 * Shift Not Closed Error
 */
export declare class ShiftNotClosedError extends Error {
    constructor();
}
/**
 * Insufficient Permissions Error
 */
export declare class InsufficientShiftPermissionsError extends Error {
    constructor(action: string);
}
/**
 * Cash Discrepancy Detected (Warning, not blocking)
 */
export declare class CashDiscrepancyWarning extends Error {
    readonly discrepancyAmount: number;
    readonly discrepancyPercent: number;
    constructor(discrepancyAmount: number, discrepancyPercent: number);
}
/**
 * Shift Limit Exceeded Error
 */
export declare class ShiftLimitExceededError extends Error {
    constructor(reason: string);
}
//# sourceMappingURL=ShiftExceptions.d.ts.map