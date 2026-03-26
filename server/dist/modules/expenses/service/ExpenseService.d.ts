import { ExpenseCategory, ExpenseStatus, PrismaClient } from '@prisma/client';
import { IExpenseService, ICreateExpenseData, IUpdateExpenseData, IQueryOptions, IExpense, IExpenseStats } from '../interfaces';
import { ExpenseRepository } from '../repository';
/**
 * Expense Service - Business Logic Layer
 */
export declare class ExpenseService implements IExpenseService {
    private readonly repository;
    private readonly prisma?;
    constructor(repository: ExpenseRepository, prisma?: PrismaClient | undefined);
    /**
     * Create new expense with validation
     */
    createExpense(data: ICreateExpenseData): Promise<IExpense>;
    /**
     * Get expense by ID
     */
    getExpenseById(id: string): Promise<IExpense>;
    /**
     * Get all expenses with pagination
     */
    getAllExpenses(options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Update expense
     */
    updateExpense(id: string, data: IUpdateExpenseData): Promise<IExpense>;
    /**
     * Mark expense as paid
     */
    markAsPaid(id: string): Promise<IExpense>;
    /**
     * Cancel expense
     */
    cancelExpense(id: string): Promise<IExpense>;
    /**
     * Delete expense (soft delete)
     */
    deleteExpense(id: string): Promise<void>;
    /**
     * Get expenses by category
     */
    getExpensesByCategory(category: ExpenseCategory, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Get expenses by date range
     */
    getExpensesByDateRange(startDate: Date, endDate: Date, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Get expenses by status
     */
    getExpensesByStatus(status: ExpenseStatus, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Search expenses
     */
    searchExpenses(query: string, options: IQueryOptions): Promise<{
        expenses: IExpense[];
        total: number;
    }>;
    /**
     * Get expense statistics
     */
    getExpenseStatistics(startDate: Date, endDate: Date): Promise<IExpenseStats>;
    /**
     * Get total expenses by category
     */
    getTotalExpensesByCategory(startDate: Date, endDate: Date): Promise<{
        [key: string]: any;
    }>;
}
//# sourceMappingURL=ExpenseService.d.ts.map