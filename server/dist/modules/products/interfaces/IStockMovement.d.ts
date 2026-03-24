/**
 * Stock Movement Entity Interface
 */
export interface IStockMovement {
    id: string;
    productId: string;
    type: 'PURCHASE' | 'SALE' | 'RETURN' | 'ADJUSTMENT' | 'DAMAGE' | 'TRANSFER';
    quantity: number;
    previousStock: number;
    newStock: number;
    reason: string | null;
    reference: string | null;
    createdById: string | null;
    createdAt: Date;
}
/**
 * Stock Movement Record (for creating)
 */
export interface IStockMovementRecord {
    productId: string;
    type: 'PURCHASE' | 'SALE' | 'RETURN' | 'ADJUSTMENT' | 'DAMAGE' | 'TRANSFER';
    quantity: number;
    reason: string;
    reference?: string | null;
    notes?: string | null;
    createdById?: string | null;
}
/**
 * Inventory Balance Info
 */
export interface IInventoryBalance {
    productId: string;
    currentStock: number;
    minStock: number;
    maxStock: number | null;
    isLowStock: boolean;
    isOverstock: boolean;
}
/**
 * Inventory Summary
 */
export interface IInventorySummary {
    totalItems: number;
    totalValue: number;
    lowStockProducts: number;
    overStockProducts: number;
    averageStockLevel: number;
}
/**
 * Stock movement query options
 */
export interface IStockMovementQueryOptions {
    page?: number;
    limit?: number;
    type?: string;
    sortBy?: 'createdAt' | 'quantity';
    sortOrder?: 'asc' | 'desc';
}
//# sourceMappingURL=IStockMovement.d.ts.map