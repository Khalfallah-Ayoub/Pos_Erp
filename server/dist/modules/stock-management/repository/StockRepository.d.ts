import { PrismaClient } from '@prisma/client';
import { IStockBalance, IStockRepository, IStockQueryOptions, IInventoryValuation, IInventorySummary } from '../interfaces';
/**
 * Stock Repository - Data Access Layer
 * معالجة جميع استعلامات المخزون والأرصدة
 */
export declare class StockRepository implements IStockRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * احصل على رصيد منتج واحد
     */
    getBalance(productId: string): Promise<IStockBalance>;
    /**
     * احصل على أرصدة جميع المنتجات مع التصفية والترقيم
     */
    getBalances(options?: IStockQueryOptions): Promise<{
        balances: IStockBalance[];
        total: number;
        pagination: any;
    }>;
    /**
     * الحصول على قيمة المخزون الإجمالية
     */
    getValuation(): Promise<IInventoryValuation>;
    /**
     * ملخص المخزون
     */
    getSummary(): Promise<IInventorySummary>;
    /**
     * المنتجات ذات المخزون المنخفض
     */
    getLowStockProducts(limit?: number): Promise<IStockBalance[]>;
    /**
     * المنتجات ذات المخزون الزائد
     */
    getOverstockProducts(limit?: number): Promise<IStockBalance[]>;
    /**
     * المنتجات حسب الفئة
     */
    getByCategory(categoryId: string): Promise<IStockBalance[]>;
    /**
     * تحديث رصيد المنتج
     */
    updateBalance(productId: string, newQuantity: number): Promise<IStockBalance>;
    private calculateAlertLevel;
    private getOrderBy;
}
//# sourceMappingURL=StockRepository.d.ts.map