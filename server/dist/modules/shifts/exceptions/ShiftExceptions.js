"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShiftLimitExceededError = exports.CashDiscrepancyWarning = exports.InsufficientShiftPermissionsError = exports.ShiftNotClosedError = exports.ShiftAlreadyClosedError = exports.InvalidActualCashError = exports.InvalidOpeningCashError = exports.NoActiveShiftError = exports.ShiftAlreadyOpenError = exports.ShiftNotFoundError = void 0;
/**
 * Shift Not Found Error
 */
class ShiftNotFoundError extends Error {
    constructor(shiftId) {
        super(`الوردية رقم ${shiftId} غير موجودة`);
        this.name = 'ShiftNotFoundError';
    }
}
exports.ShiftNotFoundError = ShiftNotFoundError;
/**
 * Shift Already Open Error
 */
class ShiftAlreadyOpenError extends Error {
    constructor(userId) {
        super('يوجد وردية مفتوحة بالفعل. يجب إغلاقها أولاً');
        this.name = 'ShiftAlreadyOpenError';
    }
}
exports.ShiftAlreadyOpenError = ShiftAlreadyOpenError;
/**
 * No Active Shift Error
 */
class NoActiveShiftError extends Error {
    constructor() {
        super('لا يوجد وردية مفتوحة حالياً');
        this.name = 'NoActiveShiftError';
    }
}
exports.NoActiveShiftError = NoActiveShiftError;
/**
 * Invalid Opening Cash Error
 */
class InvalidOpeningCashError extends Error {
    constructor(reason) {
        super(`الرصيد الافتتاحي غير صحيح: ${reason}`);
        this.name = 'InvalidOpeningCashError';
    }
}
exports.InvalidOpeningCashError = InvalidOpeningCashError;
/**
 * Invalid Actual Cash Error
 */
class InvalidActualCashError extends Error {
    constructor(reason) {
        super(`الرصيد الفعلي غير صحيح: ${reason}`);
        this.name = 'InvalidActualCashError';
    }
}
exports.InvalidActualCashError = InvalidActualCashError;
/**
 * Shift Already Closed Error
 */
class ShiftAlreadyClosedError extends Error {
    constructor() {
        super('الوردية مغلقة بالفعل. لا يمكن إجراء هذه العملية');
        this.name = 'ShiftAlreadyClosedError';
    }
}
exports.ShiftAlreadyClosedError = ShiftAlreadyClosedError;
/**
 * Shift Not Closed Error
 */
class ShiftNotClosedError extends Error {
    constructor() {
        super('الوردية لم تكن مغلقة. يجب إغلاق الوردية أولاً');
        this.name = 'ShiftNotClosedError';
    }
}
exports.ShiftNotClosedError = ShiftNotClosedError;
/**
 * Insufficient Permissions Error
 */
class InsufficientShiftPermissionsError extends Error {
    constructor(action) {
        super(`ليس لديك صلاحية ${action}`);
        this.name = 'InsufficientShiftPermissionsError';
    }
}
exports.InsufficientShiftPermissionsError = InsufficientShiftPermissionsError;
/**
 * Cash Discrepancy Detected (Warning, not blocking)
 */
class CashDiscrepancyWarning extends Error {
    discrepancyAmount;
    discrepancyPercent;
    constructor(discrepancyAmount, discrepancyPercent) {
        super(`تم اكتشاف فرق في الكاشير: ${discrepancyAmount} ريال (${discrepancyPercent}%)`);
        this.name = 'CashDiscrepancyWarning';
        this.discrepancyAmount = discrepancyAmount;
        this.discrepancyPercent = discrepancyPercent;
    }
}
exports.CashDiscrepancyWarning = CashDiscrepancyWarning;
/**
 * Shift Limit Exceeded Error
 */
class ShiftLimitExceededError extends Error {
    constructor(reason) {
        super(`تجاوز حد الورديات: ${reason}`);
        this.name = 'ShiftLimitExceededError';
    }
}
exports.ShiftLimitExceededError = ShiftLimitExceededError;
//# sourceMappingURL=ShiftExceptions.js.map