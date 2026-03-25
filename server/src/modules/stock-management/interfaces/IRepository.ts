// ============================================================================
// Stock Management - Repository Contracts
// ============================================================================

import {
  IStockBalance,
  IStockMovement,
  IStockMovementRecord,
  IStockAlert,
  IInventoryValuation,
  IInventorySummary,
  IStockQueryOptions,
  IMovementQueryOptions,
  IBalanceHistoryPoint,
  IPaginationInfo,
} from './IStock';
import { Decimal } from '@prisma/client/runtime/library';

/**
 * Stock Repository - Data Access Layer
 */
export interface IStockRepository {
  // Balance operations
  getBalance(productId: string): Promise<IStockBalance>;
  getBalances(options?: IStockQueryOptions): Promise<{
    balances: IStockBalance[];
    total: number;
    pagination: IPaginationInfo;
  }>;

  // Valuation
  getValuation(): Promise<IInventoryValuation>;
  getSummary(): Promise<IInventorySummary>;

  // Advanced queries
  getLowStockProducts(limit?: number): Promise<IStockBalance[]>;
  getOverstockProducts(limit?: number): Promise<IStockBalance[]>;
  getByCategory(categoryId: string): Promise<IStockBalance[]>;

  // Updates
  updateBalance(productId: string, newQuantity: number): Promise<IStockBalance>;
}

/**
 * Stock Movement Repository - Movement History
 */
export interface IMovementRepository {
  // Record movement
  recordMovement(data: IStockMovementRecord): Promise<IStockMovement>;

  // Query movements
  getMovements(options?: IMovementQueryOptions): Promise<{
    movements: IStockMovement[];
    total: number;
    pagination: IPaginationInfo;
  }>;

  getMovementsByProduct(productId: string, limit?: number): Promise<IStockMovement[]>;
  getMovementsByType(type: string, limit?: number): Promise<IStockMovement[]>;

  // History
  getBalanceHistory(productId: string): Promise<IBalanceHistoryPoint[]>;
  getAuditTrail(startDate?: Date, endDate?: Date): Promise<IStockMovement[]>;
}

/**
 * Stock Alert Repository - Alerts & Warnings
 */
export interface IAlertRepository {
  // Generate alerts
  generateAlerts(): Promise<IStockAlert[]>;
  getCriticalAlerts(): Promise<IStockAlert[]>;
  getWarningAlerts(): Promise<IStockAlert[]>;
  getOverstockAlerts(): Promise<IStockAlert[]>;

  // Query
  getAlerts(productId?: string): Promise<IStockAlert[]>;
}
