import { IExpense, IExpenseStats } from '../interfaces';
/**
 * Transform Expense Entity to Response DTO
 */
export declare class ExpenseResponseDto {
    static fromEntity(expense: IExpense): {
        id: string;
        title: string;
        description: string | null;
        category: import(".prisma/client").$Enums.ExpenseCategory;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        amount: number;
        expenseDate: Date;
        supplierId: string | null;
        purchaseOrderId: string | null;
        shiftId: string | null;
        createdById: string | null;
        attachmentUrls: string[];
        notes: string | null;
        isSynced: boolean;
        syncedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
    };
    static fromMultiple(expenses: IExpense[]): {
        id: string;
        title: string;
        description: string | null;
        category: import(".prisma/client").$Enums.ExpenseCategory;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        amount: number;
        expenseDate: Date;
        supplierId: string | null;
        purchaseOrderId: string | null;
        shiftId: string | null;
        createdById: string | null;
        attachmentUrls: string[];
        notes: string | null;
        isSynced: boolean;
        syncedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
    }[];
}
/**
 * Expense Statistics Response DTO
 */
export declare class ExpenseStatsResponseDto {
    static fromEntity(stats: IExpenseStats): {
        totalExpenses: number;
        paidAmount: number;
        pendingAmount: number;
        cancelledAmount: number;
        expenseCount: number;
        paidCount: number;
        pendingCount: number;
        cancelledCount: number;
        byCategory: any;
        byStatus: {
            PENDING: {
                amount: number;
                count: number;
            };
            PAID: {
                amount: number;
                count: number;
            };
            CANCELLED: {
                amount: number;
                count: number;
            };
        };
    };
}
//# sourceMappingURL=response.dto.d.ts.map