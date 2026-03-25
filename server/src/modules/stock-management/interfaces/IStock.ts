// ============================================================================
// Stock Management - Data Models و Interfaces
// ============================================================================

import { Decimal } from '@prisma/client/runtime/library';

// Stock Movement Types
export type StockOperationType = 'ADD' | 'REMOVE' | 'ADJUST' | 'TRANSFER';

// Alert Levels
export enum AlertLevel {
  CRITICAL = 'CRITICAL',    // Below minimum stock
  WARNING = 'WARNING',       // Near minimum
  NORMAL = 'NORMAL',        // Healthy range
  OVERSTOCK = 'OVERSTOCK',  // Above maximum
}

/**
 * Stock Balance for a product
 */
export interface IStockBalance {
  productId: string;
  product: {
    id: string;
    name: string;
    code: string | null;
    costPrice: Decimal;
    sellingPrice: Decimal;
    unit: string;
  };
  currentStock: number;
  minStock: number;
  maxStock?: number | null;
  alertLevel: AlertLevel;
  daysToStockout?: number;
  value: Decimal;  // currentStock * costPrice
}

/**
 * Stock Movement Record
 */
export interface IStockMovement {
  id: string;
  productId: string;
  type: string;  // PURCHASE|SALE|RETURN|ADJUSTMENT|DAMAGE|TRANSFER
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string | null;
  reference?: string | null;
  createdById?: string | null;
  createdAt: Date;
}

/**
 * For recording a new stock movement
 */
export interface IStockMovementRecord {
  productId: string;
  type: string;
  quantity: number;
  reason?: string;
  reference?: string;
  notes?: string;
  createdById?: string;
}

/**
 * Stock Alert
 */
export interface IStockAlert {
  productId: string;
  productName: string;
  currentStock: number;
  minStock: number;
  maxStock?: number | null;
  level: AlertLevel;
  message: string;
  daysToStockout?: number;
  suggestedAction?: string;
  createdAt: Date;
}

/**
 * Inventory Valuation Summary
 */
export interface IInventoryValuation {
  totalItems: number;
  totalValue: Decimal;
  byCategory: {
    categoryId: string;
    categoryName: string;
    totalItems: number;
    totalValue: Decimal;
    percentage: number;
  }[];
  topProducts: {
    productId: string;
    productName: string;
    code: string | null;
    quantity: number;
    value: Decimal;
  }[];
  lowValueProducts: {
    productId: string;
    productName: string;
    quantity: number;
    value: Decimal;
  }[];
}

/**
 * Inventory Summary
 */
export interface IInventorySummary {
  total: number;
  active: number;
  lowStock: number;
  overstock: number;
  totalValue: Decimal;
  byCategory: {
    categoryName: string;
    count: number;
    value: Decimal;
  }[];
}

/**
 * Query Options for Stock queries
 */
export interface IStockQueryOptions {
  page?: number;
  limit?: number;
  categoryId?: string;
  alertLevel?: AlertLevel;
  sortBy?: 'name' | 'stock' | 'value' | 'alertLevel';
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

/**
 * Movement Query Options
 */
export interface IMovementQueryOptions {
  page?: number;
  limit?: number;
  productId?: string;
  type?: string;
  startDate?: Date;
  endDate?: Date;
  sortBy?: 'createdAt' | 'quantity';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Balance History Point
 */
export interface IBalanceHistoryPoint {
  date: Date;
  quantity: number;
  movement: string;  // Type of movement
}

/**
 * Pagination Info
 */
export interface IPaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
