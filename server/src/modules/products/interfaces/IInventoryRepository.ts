import { IStockMovement, IStockMovementRecord, IInventorySummary, IStockMovementQueryOptions } from './IStockMovement';

/**
 * Inventory/Stock Movement Repository Contract
 */
export interface IInventoryRepository {
  // Movement recording
  recordMovement(data: IStockMovementRecord): Promise<IStockMovement>;

  // Queries
  getMovements(productId: string, options?: IStockMovementQueryOptions): Promise<{ movements: IStockMovement[]; total: number }>;
  getMovementsByType(productId: string, type: string): Promise<IStockMovement[]>;
  getMovementHistory(productId: string, limit?: number): Promise<IStockMovement[]>;

  // Balance
  getCurrentBalance(productId: string): Promise<number>;
  getInventorySummary(): Promise<IInventorySummary>;
  getInventoryValue(): Promise<{ totalValue: number; averageValue: number }>;

  // Advanced
  getMovementsByDateRange(productId: string, startDate: Date, endDate: Date): Promise<IStockMovement[]>;
}
