import { ExpenseCategory, ExpenseStatus, PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  IExpenseService,
  ICreateExpenseData,
  IUpdateExpenseData,
  IQueryOptions,
  IExpense,
  IExpenseStats,
} from '../interfaces';
import { ExpenseRepository } from '../repository';
import {
  ExpenseNotFoundError,
  InvalidExpenseStatusError,
  ExpenseAlreadyPaidError,
  ExpenseAlreadyCancelledError,
  InvalidExpenseAmountError,
  SupplierNotFoundError,
  PurchaseOrderNotFoundError,
  ShiftNotFoundError,
  InvalidExpenseCategoryError,
} from '../exceptions/ExpenseExceptions';

/**
 * Expense Service - Business Logic Layer
 */
export class ExpenseService implements IExpenseService {
  constructor(private readonly repository: ExpenseRepository, private readonly prisma?: PrismaClient) {}

  /**
   * Create new expense with validation
   */
  async createExpense(data: ICreateExpenseData): Promise<IExpense> {
    // Validate amount
    if (data.amount <= 0) {
      throw new InvalidExpenseAmountError('المبلغ يجب أن يكون أكبر من صفر');
    }

    // Validate supplier if provided
    if (data.supplierId && this.prisma) {
      const supplier = await this.prisma.supplier.findUnique({
        where: { id: data.supplierId },
      });
      if (!supplier) {
        throw new SupplierNotFoundError(data.supplierId);
      }
    }

    // Validate purchase order if provided
    if (data.purchaseOrderId && this.prisma) {
      const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
        where: { id: data.purchaseOrderId },
      });
      if (!purchaseOrder) {
        throw new PurchaseOrderNotFoundError(data.purchaseOrderId);
      }
    }

    // Validate shift if provided
    if (data.shiftId && this.prisma) {
      const shift = await this.prisma.shift.findUnique({
        where: { id: data.shiftId },
      });
      if (!shift) {
        throw new ShiftNotFoundError(data.shiftId);
      }
    }

    return this.repository.create(data);
  }

  /**
   * Get expense by ID
   */
  async getExpenseById(id: string): Promise<IExpense> {
    const expense = await this.repository.findById(id);
    if (!expense || expense.deletedAt) {
      throw new ExpenseNotFoundError(id);
    }
    return expense;
  }

  /**
   * Get all expenses with pagination
   */
  async getAllExpenses(options: IQueryOptions): Promise<{ expenses: IExpense[]; total: number }> {
    return this.repository.findAll(options);
  }

  /**
   * Update expense
   */
  async updateExpense(id: string, data: IUpdateExpenseData): Promise<IExpense> {
    const expense = await this.getExpenseById(id);

    // Cannot update paid or cancelled expenses
    if (expense.status === 'PAID') {
      throw new ExpenseAlreadyPaidError(id);
    }

    if (expense.status === 'CANCELLED') {
      throw new ExpenseAlreadyCancelledError(id);
    }

    return this.repository.update(id, data);
  }

  /**
   * Mark expense as paid
   */
  async markAsPaid(id: string): Promise<IExpense> {
    const expense = await this.getExpenseById(id);

    if (expense.status === 'PAID') {
      throw new ExpenseAlreadyPaidError(id);
    }

    if (expense.status === 'CANCELLED') {
      throw new ExpenseAlreadyCancelledError(id);
    }

    return this.repository.update(id, { status: 'PAID' });
  }

  /**
   * Cancel expense
   */
  async cancelExpense(id: string): Promise<IExpense> {
    const expense = await this.getExpenseById(id);

    if (expense.status === 'CANCELLED') {
      throw new ExpenseAlreadyCancelledError(id);
    }

    return this.repository.update(id, { status: 'CANCELLED' });
  }

  /**
   * Delete expense (soft delete)
   */
  async deleteExpense(id: string): Promise<void> {
    const expense = await this.getExpenseById(id);
    await this.repository.softDelete(id);
  }

  /**
   * Get expenses by category
   */
  async getExpensesByCategory(category: ExpenseCategory, options: IQueryOptions): Promise<{ expenses: IExpense[]; total: number }> {
    return this.repository.findByCategory(category, options);
  }

  /**
   * Get expenses by date range
   */
  async getExpensesByDateRange(startDate: Date, endDate: Date, options: IQueryOptions): Promise<{ expenses: IExpense[]; total: number }> {
    if (startDate >= endDate) {
      throw new Error('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
    }
    return this.repository.findByDateRange(startDate, endDate, options);
  }

  /**
   * Get expenses by status
   */
  async getExpensesByStatus(status: ExpenseStatus, options: IQueryOptions): Promise<{ expenses: IExpense[]; total: number }> {
    return this.repository.findByStatus(status, options);
  }

  /**
   * Search expenses
   */
  async searchExpenses(query: string, options: IQueryOptions): Promise<{ expenses: IExpense[]; total: number }> {
    if (query.length < 2) {
      throw new Error('البحث يجب أن يكون حرفين على الأقل');
    }
    return this.repository.search(query, options);
  }

  /**
   * Get expense statistics
   */
  async getExpenseStatistics(startDate: Date, endDate: Date): Promise<IExpenseStats> {
    if (startDate >= endDate) {
      throw new Error('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
    }
    return this.repository.getStatistics(startDate, endDate);
  }

  /**
   * Get total expenses by category
   */
  async getTotalExpensesByCategory(startDate: Date, endDate: Date): Promise<{ [key: string]: any }> {
    if (startDate >= endDate) {
      throw new Error('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
    }
    return this.repository.getTotalByCategory(startDate, endDate);
  }
}
