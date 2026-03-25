import { PrismaClient } from '@prisma/client';
import { IStockMovement, IStockMovementRecord, IMovementRepository, IMovementQueryOptions, IBalanceHistoryPoint } from '../interfaces';
/**
 * Movement Repository - حركات المخزون
 * معالجة تسجيل وتتبع حركات المخزون
 */
export declare class MovementRepository implements IMovementRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * تسجيل حركة مخزون جديدة
     */
    recordMovement(data: IStockMovementRecord): Promise<IStockMovement>;
    /**
     * احصل على حركات المخزون مع الترقيم والتصفية
     */
    getMovements(options?: IMovementQueryOptions): Promise<{
        movements: IStockMovement[];
        total: number;
        pagination: any;
    }>;
    /**
     * احصل على حركات منتج واحد
     */
    getMovementsByProduct(productId: string, limit?: number): Promise<IStockMovement[]>;
    /**
     * احصل على حركات حسب النوع
     */
    getMovementsByType(type: string, limit?: number): Promise<IStockMovement[]>;
    /**
     * الحصول على سجل رصيد المنتج عبر الزمن
     */
    getBalanceHistory(productId: string): Promise<IBalanceHistoryPoint[]>;
    /**
     * الحصول على سجل تدقيق كامل (جميع الحركات)
     */
    getAuditTrail(startDate?: Date, endDate?: Date): Promise<IStockMovement[]>;
}
//# sourceMappingURL=MovementRepository.d.ts.map