import { IStockBalance, IStockMovement, IStockMovementRecord, IStockAlert, IInventoryValuation, IInventorySummary, IStockQueryOptions, IMovementQueryOptions, IBalanceHistoryPoint, IPaginationInfo } from './IStock';
/**
 * Stock Repository - Data Access Layer
 */
export interface IStockRepository {
    getBalance(productId: string): Promise<IStockBalance>;
    getBalances(options?: IStockQueryOptions): Promise<{
        balances: IStockBalance[];
        total: number;
        pagination: IPaginationInfo;
    }>;
    getValuation(): Promise<IInventoryValuation>;
    getSummary(): Promise<IInventorySummary>;
    getLowStockProducts(limit?: number): Promise<IStockBalance[]>;
    getOverstockProducts(limit?: number): Promise<IStockBalance[]>;
    getByCategory(categoryId: string): Promise<IStockBalance[]>;
    updateBalance(productId: string, newQuantity: number): Promise<IStockBalance>;
}
/**
 * Stock Movement Repository - Movement History
 */
export interface IMovementRepository {
    recordMovement(data: IStockMovementRecord): Promise<IStockMovement>;
    getMovements(options?: IMovementQueryOptions): Promise<{
        movements: IStockMovement[];
        total: number;
        pagination: IPaginationInfo;
    }>;
    getMovementsByProduct(productId: string, limit?: number): Promise<IStockMovement[]>;
    getMovementsByType(type: string, limit?: number): Promise<IStockMovement[]>;
    getBalanceHistory(productId: string): Promise<IBalanceHistoryPoint[]>;
    getAuditTrail(startDate?: Date, endDate?: Date): Promise<IStockMovement[]>;
}
/**
 * Stock Alert Repository - Alerts & Warnings
 */
export interface IAlertRepository {
    generateAlerts(): Promise<IStockAlert[]>;
    getCriticalAlerts(): Promise<IStockAlert[]>;
    getWarningAlerts(): Promise<IStockAlert[]>;
    getOverstockAlerts(): Promise<IStockAlert[]>;
    getAlerts(productId?: string): Promise<IStockAlert[]>;
}
//# sourceMappingURL=IRepository.d.ts.map