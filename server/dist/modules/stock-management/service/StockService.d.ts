import { IStockBalance, IStockMovement, IStockAlert, IInventoryValuation, IInventorySummary, IStockService, IStockQueryOptions, IMovementQueryOptions, IBalanceHistoryPoint } from '../interfaces';
import { StockRepository, MovementRepository, AlertRepository } from '../repository';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';
/**
 * Custom Exceptions
 */
export declare class ProductNotFoundError extends Error {
    constructor(id: string);
}
export declare class InsufficientStockError extends Error {
    constructor(productName: string, needed: number, available: number);
}
export declare class InvalidQuantityError extends Error {
    constructor(message: string);
}
/**
 * Stock Service - منطق الأعمال
 */
export declare class StockService implements IStockService {
    private readonly stockRepository;
    private readonly movementRepository;
    private readonly alertRepository;
    private readonly notificationService?;
    private readonly userRepository?;
    constructor(stockRepository: StockRepository, movementRepository: MovementRepository, alertRepository: AlertRepository, notificationService?: INotificationService | undefined, userRepository?: UserRepository | undefined);
    /**
     * إضافة مخزون
     */
    addStock(productId: string, quantity: number, reason: string, reference?: string, notes?: string, userId?: string): Promise<IStockMovement>;
    /**
     * إنقاص المخزون
     */
    removeStock(productId: string, quantity: number, reason: string, reference?: string, notes?: string, userId?: string): Promise<IStockMovement>;
    /**
     * تصحيح المخزون لكمية محددة
     */
    adjustStock(productId: string, newQuantity: number, reason: string, notes?: string, userId?: string): Promise<IStockMovement>;
    /**
     * نقل المخزون بين المنتجات
     */
    transferStock(fromProductId: string, toProductId: string, quantity: number, reason: string, userId?: string): Promise<void>;
    /**
     * احصل على رصيد منتج
     */
    getBalance(productId: string): Promise<IStockBalance>;
    /**
     * احصل على أرصدة متعددة
     */
    getBalances(options?: IStockQueryOptions): Promise<{
        balances: IStockBalance[];
        total: number;
        pagination: any;
    }>;
    /**
     * قيمة المخزون الإجمالية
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
     * المنتجات ذات الإفراط في المخزون
     */
    getOverstockProducts(limit?: number): Promise<IStockBalance[]>;
    /**
     * المنتجات حسب الفئة
     */
    getByCategory(categoryId: string): Promise<IStockBalance[]>;
    /**
     * احصل على الحركات
     */
    getMovements(options?: IMovementQueryOptions): Promise<{
        movements: IStockMovement[];
        total: number;
        pagination: any;
    }>;
    /**
     * احصل على حركات منتج
     */
    getMovementsByProduct(productId: string, limit?: number): Promise<IStockMovement[]>;
    /**
     * احصل على حركات حسب النوع
     */
    getMovementsByType(type: string, limit?: number): Promise<IStockMovement[]>;
    /**
     * سجل التوازن عبر الزمن
     */
    getBalanceHistory(productId: string): Promise<IBalanceHistoryPoint[]>;
    /**
     * سجل التدقيق الكامل
     */
    getAuditTrail(startDate?: Date, endDate?: Date): Promise<IStockMovement[]>;
    /**
     * توليد التنبيهات
     */
    generateAlerts(): Promise<IStockAlert[]>;
    /**
     * التنبيهات الحرجة
     */
    getCriticalAlerts(): Promise<IStockAlert[]>;
    /**
     * تنبيهات التحذير
     */
    getWarningAlerts(): Promise<IStockAlert[]>;
    /**
     * تنبيهات الإفراط في المخزون
     */
    getOverstockAlerts(): Promise<IStockAlert[]>;
}
//# sourceMappingURL=StockService.d.ts.map