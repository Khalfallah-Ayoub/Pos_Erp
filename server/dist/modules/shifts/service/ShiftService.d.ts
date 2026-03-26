import { PrismaClient } from '@prisma/client';
import { IShift, IShiftService, IShiftRepository, ICreateShiftData, ICloseShiftData, IReconcileShiftData, IReopenShiftData, IQueryOptions, IShiftSummary } from '../interfaces';
/**
 * Shift Service - Business Logic Layer
 */
export declare class ShiftService implements IShiftService {
    private readonly repository;
    private readonly prisma;
    constructor(repository: IShiftRepository, prisma: PrismaClient);
    /**
     * Open a new shift
     */
    openShift(data: ICreateShiftData, userId: string): Promise<IShift>;
    /**
     * Get shift by ID
     */
    getShiftById(id: string): Promise<IShift | null>;
    /**
     * Get current active shift for user
     */
    getCurrentShift(userId: string): Promise<IShift | null>;
    /**
     * Get all shifts with filtering and pagination
     */
    getAllShifts(options: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    /**
     * Close a shift
     */
    closeShift(id: string, data: ICloseShiftData, userId: string): Promise<IShift>;
    /**
     * Reconcile a closed shift (Admin approval)
     */
    reconcileShift(id: string, data: IReconcileShiftData, userId: string): Promise<IShift>;
    /**
     * Reopen a closed shift (for corrections)
     */
    reopenShift(id: string, data: IReopenShiftData, userId: string): Promise<IShift>;
    /**
     * Get comprehensive shift summary
     */
    getShiftSummary(id: string): Promise<IShiftSummary>;
    /**
     * Update shift totals from linked records
     * Called when sales/expenses are added/removed
     */
    updateShiftTotals(shiftId: string): Promise<void>;
}
//# sourceMappingURL=ShiftService.d.ts.map