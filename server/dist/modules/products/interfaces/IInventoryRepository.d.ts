import { IStockMovement, IStockMovementRecord, IInventorySummary, IStockMovementQueryOptions } from './IStockMovement';
/**
 * Inventory/Stock Movement Repository Contract
 */
export interface IInventoryRepository {
    recordMovement(data: IStockMovementRecord): Promise<IStockMovement>;
    getMovements(productId: string, options?: IStockMovementQueryOptions): Promise<{
        movements: IStockMovement[];
        total: number;
    }>;
    getMovementsByType(productId: string, type: string): Promise<IStockMovement[]>;
    getMovementHistory(productId: string, limit?: number): Promise<IStockMovement[]>;
    getCurrentBalance(productId: string): Promise<number>;
    getInventorySummary(): Promise<IInventorySummary>;
    getInventoryValue(): Promise<{
        totalValue: number;
        averageValue: number;
    }>;
    getMovementsByDateRange(productId: string, startDate: Date, endDate: Date): Promise<IStockMovement[]>;
}
//# sourceMappingURL=IInventoryRepository.d.ts.map