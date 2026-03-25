// ============================================================================
// Stock Management - Service Contracts
// ============================================================================

import {
  IStockBalance,
  IStockMovement,
  IStockAlert,
  IInventoryValuation,
  IInventorySummary,
  IStockQueryOptions,
  IMovementQueryOptions,
  IBalanceHistoryPoint,
} from './IStock';

/**
 * Stock Service - Business Logic
 */
export interface IStockService {
  // Stock operations
  addStock(
    productId: string,
    quantity: number,
    reason: string,
    reference?: string,
    notes?: string,
    userId?: string
  ): Promise<IStockMovement>;

  removeStock(
    productId: string,
    quantity: number,
    reason: string,
    reference?: string,
    notes?: string,
    userId?: string
  ): Promise<IStockMovement>;

  adjustStock(
    productId: string,
    newQuantity: number,
    reason: string,
    notes?: string,
    userId?: string
  ): Promise<IStockMovement>;

  transferStock(
    fromProductId: string,
    toProductId: string,
    quantity: number,
    reason: string,
    userId?: string
  ): Promise<void>;

  // Balance queries
  getBalance(productId: string): Promise<IStockBalance>;
  getBalances(options?: IStockQueryOptions): Promise<{
    balances: IStockBalance[];
    total: number;
    pagination: any;
  }>;

  // Valuation
  getValuation(): Promise<IInventoryValuation>;
  getSummary(): Promise<IInventorySummary>;

  // Advanced queries
  getLowStockProducts(limit?: number): Promise<IStockBalance[]>;
  getOverstockProducts(limit?: number): Promise<IStockBalance[]>;
  getByCategory(categoryId: string): Promise<IStockBalance[]>;

  // Movement history
  getMovements(options?: IMovementQueryOptions): Promise<{
    movements: IStockMovement[];
    total: number;
    pagination: any;
  }>;

  getMovementsByProduct(productId: string, limit?: number): Promise<IStockMovement[]>;
  getMovementsByType(type: string, limit?: number): Promise<IStockMovement[]>;
  getBalanceHistory(productId: string): Promise<IBalanceHistoryPoint[]>;
  getAuditTrail(startDate?: Date, endDate?: Date): Promise<IStockMovement[]>;

  // Alerts
  generateAlerts(): Promise<IStockAlert[]>;
  getCriticalAlerts(): Promise<IStockAlert[]>;
  getWarningAlerts(): Promise<IStockAlert[]>;
  getOverstockAlerts(): Promise<IStockAlert[]>;
}
