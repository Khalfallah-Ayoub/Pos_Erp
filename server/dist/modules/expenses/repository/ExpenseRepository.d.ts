import { PrismaClient, ExpenseCategory, ExpenseStatus } from '@prisma/client';
import { IExpenseRepository, ICreateExpenseData, IUpdateExpenseData, IQueryOptions, IExpense, IExpenseStats } from '../interfaces';
/**
 * Expense Repository - Data Access Layer
 */
export declare class ExpenseRepository implements IExpenseRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Create new expense
     */
    create(data: ICreateExpenseData): Promise<IExpense>;
    /**
     * Find expense by ID
     */
    findById(id: string): Promise<IExpense | null>;
    /**
     * Get all expenses with pagination
     */
    findAll(options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Update expense
     */
    update(id: string, data: IUpdateExpenseData): Promise<IExpense>;
    /**
     * Soft delete expense
     */
    softDelete(id: string): Promise<void>;
    /**
     * Find expenses by category
     */
    findByCategory(category: ExpenseCategory, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Find expenses by date range
     */
    findByDateRange(startDate: Date, endDate: Date, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Find expenses by status
     */
    findByStatus(status: ExpenseStatus, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Search expenses by title or description
     */
    search(query: string, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Get total expenses by category for date range
     */
    getTotalByCategory(startDate: Date, endDate: Date): Promise<{
        [key: string]: any;
    }>;
    /**
     * Get expense statistics for date range
     */
    getStatistics(startDate: Date, endDate: Date): Promise<IExpenseStats>;
    /**
     * Count all expenses
     */
    count(): Promise<number>;
}
//# sourceMappingURL=ExpenseRepository.d.ts.map