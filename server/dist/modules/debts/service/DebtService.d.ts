import { IDebt, ICreateDebtData, IUpdateDebtData, IRecordDebtPaymentData, IDebtQueryOptions, IDebtStatistics, IAgingReport, IDebtService, IDebtRepository } from '../interfaces';
declare class DebtNotFoundError extends Error {
    constructor(id: string);
}
declare class CustomerNotFoundError extends Error {
    constructor(id: string);
}
declare class InvalidPaymentAmountError extends Error {
    constructor(amount: number, remaining: number);
}
declare class DebtAlreadyPaidError extends Error {
    constructor();
}
declare class InvalidDueDateError extends Error {
    constructor();
}
export declare class DebtService implements IDebtService {
    private readonly repository;
    private readonly customerRepository;
    private readonly prisma;
    constructor(repository: IDebtRepository, customerRepository: any, // Customer repository for balance updates
    prisma: any);
    /**
     * Create a new debt
     */
    createDebt(data: ICreateDebtData): Promise<IDebt>;
    /**
     * Create debt automatically from a deferred sale
     */
    createFromSale(saleId: string, customerId: string, amount: number, dueDate?: Date): Promise<IDebt>;
    /**
     * Update debt information
     */
    updateDebt(id: string, data: IUpdateDebtData): Promise<IDebt>;
    /**
     * Delete debt (soft delete)
     */
    deleteDebt(id: string): Promise<IDebt>;
    /**
     * Restore deleted debt
     */
    restoreDebt(id: string): Promise<IDebt>;
    /**
     * Record a payment for a debt
     */
    recordPayment(debtId: string, payment: IRecordDebtPaymentData): Promise<IDebt>;
    /**
     * Get debt by ID
     */
    getDebtById(id: string): Promise<IDebt>;
    /**
     * Get all debts with pagination
     */
    getAllDebts(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Get debts by customer
     */
    getDebtsByCustomer(customerId: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Get debts by status
     */
    getDebtsByStatus(status: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Get overdue debts
     */
    getOverdueDebts(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Get debt statistics
     */
    getStatistics(): Promise<IDebtStatistics>;
    /**
     * Get aging report
     */
    getAgingReport(customerId?: string): Promise<IAgingReport[]>;
    /**
     * Search debts by customer name or ID
     */
    searchDebts(query: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    /**
     * Private method: Recalculate customer total debt
     * Called after debt operations to keep customer balance in sync
     */
    private recalculateCustomerBalance;
}
export { DebtNotFoundError, CustomerNotFoundError, InvalidPaymentAmountError, DebtAlreadyPaidError, InvalidDueDateError, };
//# sourceMappingURL=DebtService.d.ts.map