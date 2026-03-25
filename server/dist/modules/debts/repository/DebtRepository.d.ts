import { PrismaClient } from '@prisma/client';
import { IDebt, ICreateDebtData, IUpdateDebtData, IRecordDebtPaymentData, IDebtQueryOptions, IDebtStatistics, IAgingReport, IDebtRepository } from '../interfaces';
export declare class DebtRepository implements IDebtRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Create a new debt record
     */
    create(data: ICreateDebtData): Promise<IDebt>;
    /**
     * Find debt by ID
     */
    findById(id: string, includePayments?: boolean): Promise<IDebt | null>;
    /**
     * Find all debts with pagination
     */
    findAll(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Find debts by customer
     */
    findByCustomer(customerId: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Find debts by status
     */
    findByStatus(status: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Find overdue debts (past due date and not paid)
     */
    findOverdueDebts(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Update debt information (due date, notes)
     */
    update(id: string, data: IUpdateDebtData): Promise<IDebt>;
    /**
     * Delete debt by changing status to CANCELLED
     */
    softDelete(id: string): Promise<IDebt>;
    /**
     * Restore deleted debt by reverting status back to PENDING
     */
    restore(id: string): Promise<IDebt>;
    /**
     * Record a payment for a debt
     */
    recordPayment(debtId: string, payment: IRecordDebtPaymentData): Promise<IDebt>;
    /**
     * Get debt statistics
     */
    getStatistics(): Promise<IDebtStatistics>;
    /**
     * Get aging report
     */
    getAgingReport(customerId?: string): Promise<IAgingReport[]>;
}
//# sourceMappingURL=DebtRepository.d.ts.map