import { IDebt, IDebtPayment, IDebtStatistics, IAgingReport } from '../interfaces';
/**
 * Debt response DTO
 * Converts database entities to API-safe response objects
 */
export declare class DebtResponseDto {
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
    constructor(debt: IDebt);
    static fromEntity(debt: IDebt): DebtResponseDto;
    static fromEntities(debts: IDebt[]): DebtResponseDto[];
}
/**
 * Debt with payments response DTO
 */
export declare class DebtWithPaymentsResponseDto extends DebtResponseDto {
    payments: DebtPaymentResponseDto[];
    constructor(debt: IDebt);
    static fromEntity(debt: IDebt): DebtWithPaymentsResponseDto;
    static fromEntities(debts: IDebt[]): DebtWithPaymentsResponseDto[];
}
/**
 * Debt payment response DTO
 */
export declare class DebtPaymentResponseDto {
    id: string;
    debtId: string;
    amount: number;
    method: string;
    notes?: string | null;
    receivedById?: string | null;
    createdAt: Date;
    constructor(payment: IDebtPayment);
    static fromEntity(payment: IDebtPayment): DebtPaymentResponseDto;
    static fromEntities(payments: IDebtPayment[]): DebtPaymentResponseDto[];
}
/**
 * Debt statistics response DTO
 */
export declare class DebtStatisticsResponseDto {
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
    constructor(stats: IDebtStatistics);
    static fromEntity(stats: IDebtStatistics): DebtStatisticsResponseDto;
}
/**
 * Aging report response DTO
 */
export declare class AgingReportResponseDto {
    customerId: string;
    customerName: string;
    debtCount: number;
    totalAmount: number;
    lessThan30: number;
    from30to60: number;
    from60to90: number;
    moreThan90: number;
    constructor(report: IAgingReport);
    static fromEntity(report: IAgingReport): AgingReportResponseDto;
    static fromEntities(reports: IAgingReport[]): AgingReportResponseDto[];
}
//# sourceMappingURL=response.dto.d.ts.map