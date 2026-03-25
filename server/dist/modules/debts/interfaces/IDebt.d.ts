import { Decimal } from '@prisma/client/runtime/library';
import { Customer, User, Sale } from '@prisma/client';
export interface IDebt {
    id: string;
    customerId: string;
    customer?: Customer;
    saleId?: string | null;
    sale?: Sale | null;
    originalAmount: Decimal;
    paidAmount: Decimal;
    remainingAmount: Decimal;
    status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED';
    dueDate?: Date | null;
    notes?: string | null;
    payments?: IDebtPayment[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}
export interface IDebtPayment {
    id: string;
    debtId: string;
    debt?: IDebt;
    amount: Decimal;
    method: any;
    notes?: string | null;
    receivedById?: string | null;
    receivedBy?: User | null;
    createdAt: Date;
}
export interface ICreateDebtData {
    customerId: string;
    saleId?: string | null;
    originalAmount: number;
    dueDate?: Date | null;
    notes?: string | null;
}
export interface IUpdateDebtData {
    dueDate?: Date | null;
    notes?: string | null;
}
export interface IRecordDebtPaymentData {
    amount: number;
    method: 'CASH' | 'CARD' | 'TRANSFER';
    notes?: string | null;
    receivedById?: string | null;
}
export interface IDebtQueryOptions {
    page?: number;
    limit?: number;
    status?: string;
    customerId?: string;
    sortBy?: 'createdAt' | 'dueDate' | 'remainingAmount';
    sortOrder?: 'asc' | 'desc';
    startDate?: Date;
    endDate?: Date;
    overdueOnly?: boolean;
}
export interface IDebtStatistics {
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
}
export interface IAgingReport {
    customerId: string;
    customerName: string;
    debtCount: number;
    totalAmount: number;
    lessThan30: number;
    from30to60: number;
    from60to90: number;
    moreThan90: number;
}
export interface IDebtRepository {
    create(data: ICreateDebtData): Promise<IDebt>;
    findById(id: string, includePayments?: boolean): Promise<IDebt | null>;
    findAll(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    findByCustomer(customerId: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    findByStatus(status: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    findOverdueDebts(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    update(id: string, data: IUpdateDebtData): Promise<IDebt>;
    softDelete(id: string): Promise<IDebt>;
    restore(id: string): Promise<IDebt>;
    recordPayment(debtId: string, payment: IRecordDebtPaymentData): Promise<IDebt>;
    getStatistics(): Promise<IDebtStatistics>;
    getAgingReport(customerId?: string): Promise<IAgingReport[]>;
}
export interface IDebtService {
    createDebt(data: ICreateDebtData): Promise<IDebt>;
    createFromSale(saleId: string, customerId: string, amount: number, dueDate?: Date): Promise<IDebt>;
    updateDebt(id: string, data: IUpdateDebtData): Promise<IDebt>;
    deleteDebt(id: string): Promise<IDebt>;
    restoreDebt(id: string): Promise<IDebt>;
    recordPayment(debtId: string, payment: IRecordDebtPaymentData): Promise<IDebt>;
    getDebtById(id: string): Promise<IDebt>;
    getAllDebts(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    getDebtsByCustomer(customerId: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    getDebtsByStatus(status: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    getOverdueDebts(options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
    getStatistics(): Promise<IDebtStatistics>;
    getAgingReport(customerId?: string): Promise<IAgingReport[]>;
    searchDebts(query: string, options?: IDebtQueryOptions): Promise<{
        debts: IDebt[];
        total: number;
    }>;
}
//# sourceMappingURL=IDebt.d.ts.map