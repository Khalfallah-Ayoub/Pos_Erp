/**
 * Shift Not Found Error
 */
export class ShiftNotFoundError extends Error {
  constructor(shiftId: string) {
    super(`الوردية رقم ${shiftId} غير موجودة`);
    this.name = 'ShiftNotFoundError';
  }
}

/**
 * Shift Already Open Error
 */
export class ShiftAlreadyOpenError extends Error {
  constructor(userId: string) {
    super('يوجد وردية مفتوحة بالفعل. يجب إغلاقها أولاً');
    this.name = 'ShiftAlreadyOpenError';
  }
}

/**
 * No Active Shift Error
 */
export class NoActiveShiftError extends Error {
  constructor() {
    super('لا يوجد وردية مفتوحة حالياً');
    this.name = 'NoActiveShiftError';
  }
}

/**
 * Invalid Opening Cash Error
 */
export class InvalidOpeningCashError extends Error {
  constructor(reason: string) {
    super(`الرصيد الافتتاحي غير صحيح: ${reason}`);
    this.name = 'InvalidOpeningCashError';
  }
}

/**
 * Invalid Actual Cash Error
 */
export class InvalidActualCashError extends Error {
  constructor(reason: string) {
    super(`الرصيد الفعلي غير صحيح: ${reason}`);
    this.name = 'InvalidActualCashError';
  }
}

/**
 * Shift Already Closed Error
 */
export class ShiftAlreadyClosedError extends Error {
  constructor() {
    super('الوردية مغلقة بالفعل. لا يمكن إجراء هذه العملية');
    this.name = 'ShiftAlreadyClosedError';
  }
}

/**
 * Shift Not Closed Error
 */
export class ShiftNotClosedError extends Error {
  constructor() {
    super('الوردية لم تكن مغلقة. يجب إغلاق الوردية أولاً');
    this.name = 'ShiftNotClosedError';
  }
}

/**
 * Insufficient Permissions Error
 */
export class InsufficientShiftPermissionsError extends Error {
  constructor(action: string) {
    super(`ليس لديك صلاحية ${action}`);
    this.name = 'InsufficientShiftPermissionsError';
  }
}

/**
 * Cash Discrepancy Detected (Warning, not blocking)
 */
export class CashDiscrepancyWarning extends Error {
  public readonly discrepancyAmount: number;
  public readonly discrepancyPercent: number;

  constructor(discrepancyAmount: number, discrepancyPercent: number) {
    super(`تم اكتشاف فرق في الكاشير: ${discrepancyAmount} ريال (${discrepancyPercent}%)`);
    this.name = 'CashDiscrepancyWarning';
    this.discrepancyAmount = discrepancyAmount;
    this.discrepancyPercent = discrepancyPercent;
  }
}

/**
 * Shift Limit Exceeded Error
 */
export class ShiftLimitExceededError extends Error {
  constructor(reason: string) {
    super(`تجاوز حد الورديات: ${reason}`);
    this.name = 'ShiftLimitExceededError';
  }
}
