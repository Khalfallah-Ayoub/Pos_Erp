import { PrismaClient, ShiftStatus } from '@prisma/client';
import { IShift, IShiftRepository, ICreateShiftData, IQueryOptions } from '../interfaces';
/**
 * Shift Repository - Data Access Layer
 */
export declare class ShiftRepository implements IShiftRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Create a new shift
     */
    create(data: ICreateShiftData & {
        openedById: string;
    }): Promise<IShift>;
    /**
     * Find shift by ID
     */
    findById(id: string): Promise<IShift | null>;
    /**
     * Find all shifts with pagination and filtering
     */
    findAll(options: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    /**
     * Update shift
     */
    update(id: string, data: Partial<IShift>): Promise<IShift>;
    /**
     * Soft delete shift
     */
    softDelete(id: string): Promise<void>;
    /**
     * Find shifts by status
     */
    findByStatus(status: ShiftStatus, options?: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    /**
     * Find shifts by user
     */
    findByUser(userId: string, options?: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    /**
     * Find open shift for a user
     */
    findOpenByUser(userId: string): Promise<IShift | null>;
    /**
     * Find shifts by date range
     */
    findByDateRange(startDate: Date, endDate: Date, options?: IQueryOptions): Promise<{
        shifts: IShift[];
        total: number;
    }>;
    /**
     * Find shifts by specific date
     */
    findByDate(date: Date): Promise<IShift[]>;
    /**
     * Get shift statistics
     */
    getShiftStatistics(id: string): Promise<{
        totalSales: number;
        totalExpenses: number;
        totalRefunds: number;
        totalIn: number;
        totalOut: number;
        expectedCash: number;
    }>;
    /**
     * Generate unique shift number
     * Format: APP-YYYY-MM-DD-###
     */
    generateShiftNumber(): Promise<string>;
    /**
     * Count total shifts
     */
    count(): Promise<number>;
    /**
     * Map Prisma Shift to IShift interface
     */
    private mapShiftToInterface;
}
//# sourceMappingURL=ShiftRepository.d.ts.map