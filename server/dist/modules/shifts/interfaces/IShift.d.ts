import { ShiftStatus } from '@prisma/client';
/**
 * Shift Entity Interface
 */
export interface IShift {
    id: string;
    shiftNumber: string;
    openedById: string;
    closedById: string | null;
    status: ShiftStatus;
    openingCash: any;
    expectedCash: any;
    actualCash: any | null;
    cashDifference: any | null;
    totalSales: any;
    totalRefunds: any;
    totalExpenses: any;
    totalIn: any;
    totalOut: any;
    openedAt: Date;
    closedAt: Date | null;
    notes: string | null;
    localId: string | null;
    isSynced: boolean;
    syncedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
/**
 * Data for creating a new shift
 */
export interface ICreateShiftData {
    openingCash: number;
    notes?: string;
}
/**
 * Data for closing a shift
 */
export interface ICloseShiftData {
    actualCash: number;
    notes?: string;
}
/**
 * Data for reconciling a shift
 */
export interface IReconcileShiftData {
    approvalNotes?: string;
    adjustmentReason?: string;
}
/**
 * Data for reopening a shift
 */
export interface IReopenShiftData {
    reason: string;
}
/**
 * Shift Summary for reports
 */
export interface IShiftSummary {
    shift: IShift;
    summary: {
        cashFlow: {
            opening: number;
            sales: number;
            debtPayments: number;
            expenses: number;
            adjustments: number;
            expected: number;
            actual: number;
            difference: number;
            discrepancyPercent: number;
        };
        sales: {
            count: number;
            totalAmount: number;
            cashSales: number;
            deferredSales: number;
            refunds: number;
        };
        expenses: {
            count: number;
            totalAmount: number;
            byCategory: Record<string, number>;
        };
        products: {
            unitsSold: number;
            topProducts: Array<{
                name: string;
                qty: number;
                revenue: number;
            }>;
        };
        performance: {
            salesPerHour: number;
            avgTransactionValue: number;
            discountPercentage: number;
        };
    };
}
/**
 * Query Options for listing shifts
 */
export interface IQueryOptions {
    page?: number;
    limit?: number;
    status?: ShiftStatus;
    date?: Date;
    startDate?: Date;
    endDate?: Date;
    userId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
/**
 * Shift Service Interface
 */
export interface IShiftService {
    openShift(data: ICreateShiftData, userId: string): Promise<IShift>;
    getShiftById(id: string): Promise<IShift | null>;
    getCurrentShift(userId: string): Promise<IShift | null>;
    getAllShifts(options: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    closeShift(id: string, data: ICloseShiftData, userId: string): Promise<IShift>;
    reconcileShift(id: string, data: IReconcileShiftData, userId: string): Promise<IShift>;
    reopenShift(id: string, data: IReopenShiftData, userId: string): Promise<IShift>;
    getShiftSummary(id: string): Promise<IShiftSummary>;
    updateShiftTotals(shiftId: string): Promise<void>;
}
/**
 * Shift Repository Interface
 */
export interface IShiftRepository {
    create(data: ICreateShiftData & {
        openedById: string;
    }): Promise<IShift>;
    findById(id: string): Promise<IShift | null>;
    findAll(options: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    update(id: string, data: Partial<IShift>): Promise<IShift>;
    softDelete(id: string): Promise<void>;
    findByStatus(status: ShiftStatus, options?: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    findByUser(userId: string, options?: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    findOpenByUser(userId: string): Promise<IShift | null>;
    findByDateRange(startDate: Date, endDate: Date, options?: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    findByDate(date: Date): Promise<IShift[]>;
    getShiftStatistics(id: string): Promise<{
        totalSales: number;
        totalExpenses: number;
        totalRefunds: number;
        totalIn: number;
        totalOut: number;
        expectedCash: number;
    }>;
    generateShiftNumber(): Promise<string>;
    count(): Promise<number>;
}
//# sourceMappingURL=IShift.d.ts.map