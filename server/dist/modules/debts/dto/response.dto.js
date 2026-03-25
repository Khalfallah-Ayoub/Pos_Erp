"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgingReportResponseDto = exports.DebtStatisticsResponseDto = exports.DebtPaymentResponseDto = exports.DebtWithPaymentsResponseDto = exports.DebtResponseDto = void 0;
/**
 * Debt response DTO
 * Converts database entities to API-safe response objects
 */
class DebtResponseDto {
    id;
    customerId;
    saleId;
    originalAmount;
    paidAmount;
    remainingAmount;
    status;
    dueDate;
    notes;
    createdAt;
    updatedAt;
    constructor(debt) {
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
    static fromEntity(debt) {
        return new DebtResponseDto(debt);
    }
    static fromEntities(debts) {
        return debts.map(debt => new DebtResponseDto(debt));
    }
}
exports.DebtResponseDto = DebtResponseDto;
/**
 * Debt with payments response DTO
 */
class DebtWithPaymentsResponseDto extends DebtResponseDto {
    payments;
    constructor(debt) {
        super(debt);
        this.payments = debt.payments ? debt.payments.map(p => new DebtPaymentResponseDto(p)) : [];
    }
    static fromEntity(debt) {
        return new DebtWithPaymentsResponseDto(debt);
    }
    static fromEntities(debts) {
        return debts.map(debt => new DebtWithPaymentsResponseDto(debt));
    }
}
exports.DebtWithPaymentsResponseDto = DebtWithPaymentsResponseDto;
/**
 * Debt payment response DTO
 */
class DebtPaymentResponseDto {
    id;
    debtId;
    amount;
    method;
    notes;
    receivedById;
    createdAt;
    constructor(payment) {
        this.id = payment.id;
        this.debtId = payment.debtId;
        this.amount = Number(payment.amount);
        this.method = payment.method;
        this.notes = payment.notes;
        this.receivedById = payment.receivedById;
        this.createdAt = payment.createdAt;
    }
    static fromEntity(payment) {
        return new DebtPaymentResponseDto(payment);
    }
    static fromEntities(payments) {
        return payments.map(p => new DebtPaymentResponseDto(p));
    }
}
exports.DebtPaymentResponseDto = DebtPaymentResponseDto;
/**
 * Debt statistics response DTO
 */
class DebtStatisticsResponseDto {
    totalDebts;
    totalAmount;
    totalPaid;
    totalRemaining;
    pendingCount;
    partiallyPaidCount;
    paidCount;
    overdueCount;
    overdueDaysRange;
    averageDebtAmount;
    averageDaysOverdue;
    constructor(stats) {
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
    static fromEntity(stats) {
        return new DebtStatisticsResponseDto(stats);
    }
}
exports.DebtStatisticsResponseDto = DebtStatisticsResponseDto;
/**
 * Aging report response DTO
 */
class AgingReportResponseDto {
    customerId;
    customerName;
    debtCount;
    totalAmount;
    lessThan30;
    from30to60;
    from60to90;
    moreThan90;
    constructor(report) {
        this.customerId = report.customerId;
        this.customerName = report.customerName;
        this.debtCount = report.debtCount;
        this.totalAmount = Number(report.totalAmount);
        this.lessThan30 = Number(report.lessThan30);
        this.from30to60 = Number(report.from30to60);
        this.from60to90 = Number(report.from60to90);
        this.moreThan90 = Number(report.moreThan90);
    }
    static fromEntity(report) {
        return new AgingReportResponseDto(report);
    }
    static fromEntities(reports) {
        return reports.map(r => new AgingReportResponseDto(r));
    }
}
exports.AgingReportResponseDto = AgingReportResponseDto;
//# sourceMappingURL=response.dto.js.map