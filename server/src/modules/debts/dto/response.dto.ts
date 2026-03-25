import { IDebt, IDebtPayment, IDebtStatistics, IAgingReport } from '../interfaces';

/**
 * Debt response DTO
 * Converts database entities to API-safe response objects
 */
export class DebtResponseDto {
  id: string;
  customerId: string;
  saleId?: string | null;
  originalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: string;
  dueDate?: Date | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(debt: IDebt) {
    this.id = debt.id;
    this.customerId = debt.customerId;
    this.saleId = debt.saleId;
    this.originalAmount = Number(debt.originalAmount);
    this.paidAmount = Number(debt.paidAmount);
    this.remainingAmount = Number(debt.remainingAmount);
    this.status = debt.status;
    this.dueDate = debt.dueDate;
    this.notes = debt.notes;
    this.createdAt = debt.createdAt;
    this.updatedAt = debt.updatedAt;
  }

  static fromEntity(debt: IDebt): DebtResponseDto {
    return new DebtResponseDto(debt);
  }

  static fromEntities(debts: IDebt[]): DebtResponseDto[] {
    return debts.map(debt => new DebtResponseDto(debt));
  }
}

/**
 * Debt with payments response DTO
 */
export class DebtWithPaymentsResponseDto extends DebtResponseDto {
  payments: DebtPaymentResponseDto[];

  constructor(debt: IDebt) {
    super(debt);
    this.payments = debt.payments ? debt.payments.map(p => new DebtPaymentResponseDto(p)) : [];
  }

  static fromEntity(debt: IDebt): DebtWithPaymentsResponseDto {
    return new DebtWithPaymentsResponseDto(debt);
  }

  static fromEntities(debts: IDebt[]): DebtWithPaymentsResponseDto[] {
    return debts.map(debt => new DebtWithPaymentsResponseDto(debt));
  }
}

/**
 * Debt payment response DTO
 */
export class DebtPaymentResponseDto {
  id: string;
  debtId: string;
  amount: number;
  method: string;
  notes?: string | null;
  receivedById?: string | null;
  createdAt: Date;

  constructor(payment: IDebtPayment) {
    this.id = payment.id;
    this.debtId = payment.debtId;
    this.amount = Number(payment.amount);
    this.method = payment.method;
    this.notes = payment.notes;
    this.receivedById = payment.receivedById;
    this.createdAt = payment.createdAt;
  }

  static fromEntity(payment: IDebtPayment): DebtPaymentResponseDto {
    return new DebtPaymentResponseDto(payment);
  }

  static fromEntities(payments: IDebtPayment[]): DebtPaymentResponseDto[] {
    return payments.map(p => new DebtPaymentResponseDto(p));
  }
}

/**
 * Debt statistics response DTO
 */
export class DebtStatisticsResponseDto {
  totalDebts: number;
  totalAmount: number;
  totalPaid: number;
  totalRemaining: number;
  pendingCount: number;
  partiallyPaidCount: number;
  paidCount: number;
  overdueCount: number;
  overdueDaysRange: {
    lessThan30: number;
    from30to60: number;
    from60to90: number;
    moreThan90: number;
  };
  averageDebtAmount: number;
  averageDaysOverdue: number;

  constructor(stats: IDebtStatistics) {
    this.totalDebts = stats.totalDebts;
    this.totalAmount = Number(stats.totalAmount);
    this.totalPaid = Number(stats.totalPaid);
    this.totalRemaining = Number(stats.totalRemaining);
    this.pendingCount = stats.pendingCount;
    this.partiallyPaidCount = stats.partiallyPaidCount;
    this.paidCount = stats.paidCount;
    this.overdueCount = stats.overdueCount;
    this.overdueDaysRange = stats.overdueDaysRange;
    this.averageDebtAmount = Number(stats.averageDebtAmount);
    this.averageDaysOverdue = stats.averageDaysOverdue;
  }

  static fromEntity(stats: IDebtStatistics): DebtStatisticsResponseDto {
    return new DebtStatisticsResponseDto(stats);
  }
}

/**
 * Aging report response DTO
 */
export class AgingReportResponseDto {
  customerId: string;
  customerName: string;
  debtCount: number;
  totalAmount: number;
  lessThan30: number;
  from30to60: number;
  from60to90: number;
  moreThan90: number;

  constructor(report: IAgingReport) {
    this.customerId = report.customerId;
    this.customerName = report.customerName;
    this.debtCount = report.debtCount;
    this.totalAmount = Number(report.totalAmount);
    this.lessThan30 = Number(report.lessThan30);
    this.from30to60 = Number(report.from30to60);
    this.from60to90 = Number(report.from60to90);
    this.moreThan90 = Number(report.moreThan90);
  }

  static fromEntity(report: IAgingReport): AgingReportResponseDto {
    return new AgingReportResponseDto(report);
  }

  static fromEntities(reports: IAgingReport[]): AgingReportResponseDto[] {
    return reports.map(r => new AgingReportResponseDto(r));
  }
}
