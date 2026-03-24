import { IStockMovement, IInventorySummary } from './IStockMovement';
/**
 * Inventory Service Contract
 */
export interface IInventoryService {
    addStock(productId: string, quantity: number, reason: string, reference?: string): Promise<IStockMovement>;
    removeStock(productId: string, quantity: number, reason: string, reference?: string): Promise<IStockMovement>;
    adjustStock(productId: string, newQuantity: number, reason: string): Promise<IStockMovement>;
    transferStock(fromProductId: string, toProductId: string, quantity: number, reason: string): Promise<void>;
    getCurrentBalance(productId: string): Promise<number>;
    getMovements(productId: string, page?: number, limit?: number): Promise<{
        movements: IStockMovement[];
        total: number;
        pagination: any;
    }>;
    getMovementsByType(productId: string, type: string): Promise<IStockMovement[]>;
    getMovementHistory(productId: string, limit?: number): Promise<IStockMovement[]>;
    getInventorySummary(): Promise<IInventorySummary>;
    getInventoryReport(): Promise<any>;
    getInventoryValue(): Promise<{
        totalValue: number;
        averageValue: number;
    }>;
    validateSufficientStock(productId: string, requiredQuantity: number): Promise<void>;
    validateProductExists(productId: string): Promise<void>;
}
//# sourceMappingURL=IInventoryService.d.ts.map