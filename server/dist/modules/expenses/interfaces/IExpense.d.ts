import { ExpenseCategory, ExpenseStatus } from '@prisma/client';
/**
 * Expense Entity Interface
 */
export interface IExpense {
    id: string;
    title: string;
    description: string | null;
    category: ExpenseCategory;
    status: ExpenseStatus;
    amount: any;
    expenseDate: Date;
    supplierId: string | null;
    purchaseOrderId: string | null;
    shiftId: string | null;
    createdById: string | null;
    attachmentUrls: string[];
    notes: string | null;
    localId: string | null;
    isSynced: boolean;
    syncedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
/**
 * Create Expense Data
 */
export interface ICreateExpenseData {
    title: string;
    description?: string;
    category: ExpenseCategory;
    amount: number;
    expenseDate?: Date;
    supplierId?: string;
    purchaseOrderId?: string;
    shiftId?: string;
    attachmentUrls?: string[];
    notes?: string;
    createdById?: string;
}
/**
 * Update Expense Data
 */
export interface IUpdateExpenseData {
    title?: string;
    description?: string;
    category?: ExpenseCategory;
    amount?: number;
    expenseDate?: Date;
    status?: ExpenseStatus;
    attachmentUrls?: string[];
    notes?: string;
}
/**
 * Expense Service Interface
 */
export interface IExpenseService {
    createExpense(data: ICreateExpenseData): Promise<IExpense>;
    getExpenseById(id: string): Promise<IExpense | null>;
    getAllExpenses(options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    updateExpense(id: string, data: IUpdateExpenseData): Promise<IExpense>;
    deleteExpense(id: string): Promise<void>;
    markAsPaid(id: string): Promise<IExpense>;
    cancelExpense(id: string): Promise<IExpense>;
    getExpensesByCategory(category: ExpenseCategory, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    getExpensesByDateRange(startDate: Date, endDate: Date, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    getExpensesByStatus(status: ExpenseStatus, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    searchExpenses(query: string, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    getExpenseStatistics(startDate: Date, endDate: Date): Promise<IExpenseStats>;
    getTotalExpensesByCategory(startDate: Date, endDate: Date): Promise<{
        [key: string]: any;
    }>;
}
/**
 * Expense Repository Interface
 */
export interface IExpenseRepository {
    create(data: ICreateExpenseData): Promise<IExpense>;
    findById(id: string): Promise<IExpense | null>;
    findAll(options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    update(id: string, data: IUpdateExpenseData): Promise<IExpense>;
    softDelete(id: string): Promise<void>;
    findByCategory(category: ExpenseCategory, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    findByDateRange(startDate: Date, endDate: Date, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    findByStatus(status: ExpenseStatus, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    search(query: string, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    getTotalByCategory(startDate: Date, endDate: Date): Promise<{
        [key: string]: any;
    }>;
    getStatistics(startDate: Date, endDate: Date): Promise<IExpenseStats>;
    count(): Promise<number>;
}
/**
 * Query Options
 */
export interface IQueryOptions {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
/**
 * Expense Statistics
 */
export interface IExpenseStats {
    totalExpenses: any;
    paidAmount: any;
    pendingAmount: any;
    cancelledAmount: any;
    expenseCount: number;
    paidCount: number;
    pendingCount: number;
    cancelledCount: number;
    byCategory: {
        [key: string]: {
            amount: any;
            count: number;
        };
    };
    byStatus: {
        PENDING: {
            amount: any;
            count: number;
        };
        PAID: {
            amount: any;
            count: number;
        };
        CANCELLED: {
            amount: any;
            count: number;
        };
    };
}
//# sourceMappingURL=IExpense.d.ts.map