import { IExpense, IExpenseStats } from '../interfaces';
import { Decimal } from '@prisma/client/runtime/library';

/**
 * Transform Expense Entity to Response DTO
 */
export class ExpenseResponseDto {
  static fromEntity(expense: IExpense) {
    return {
      id: expense.id,
      title: expense.title,
      description: expense.description,
      category: expense.category,
      status: expense.status,
      amount: Number(expense.amount),
      expenseDate: expense.expenseDate,
      supplierId: expense.supplierId,
      purchaseOrderId: expense.purchaseOrderId,
      shiftId: expense.shiftId,
      createdById: expense.createdById,
      attachmentUrls: expense.attachmentUrls,
      notes: expense.notes,
      isSynced: expense.isSynced,
      syncedAt: expense.syncedAt,
      createdAt: expense.createdAt,
      updatedAt: expense.updatedAt,
      deletedAt: expense.deletedAt,
    };
  }

  static fromMultiple(expenses: IExpense[]) {
    return expenses.map(expense => this.fromEntity(expense));
  }
}

/**
 * Expense Statistics Response DTO
 */
export class ExpenseStatsResponseDto {
  static fromEntity(stats: IExpenseStats) {
    return {
      totalExpenses: Number(stats.totalExpenses),
      paidAmount: Number(stats.paidAmount),
      pendingAmount: Number(stats.pendingAmount),
      cancelledAmount: Number(stats.cancelledAmount),
      expenseCount: stats.expenseCount,
      paidCount: stats.paidCount,
      pendingCount: stats.pendingCount,
      cancelledCount: stats.cancelledCount,
      byCategory: Object.keys(stats.byCategory).reduce((acc: any, key: string) => {
        acc[key] = {
          amount: Number(stats.byCategory[key].amount),
          count: stats.byCategory[key].count,
        };
        return acc;
      }, {}),
      byStatus: {
        PENDING: {
          amount: Number(stats.byStatus.PENDING.amount),
          count: stats.byStatus.PENDING.count,
        },
        PAID: {
          amount: Number(stats.byStatus.PAID.amount),
          count: stats.byStatus.PAID.count,
        },
        CANCELLED: {
          amount: Number(stats.byStatus.CANCELLED.amount),
          count: stats.byStatus.CANCELLED.count,
        },
      },
    };
  }
}
