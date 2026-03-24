import { PrismaClient } from '@prisma/client';
import { IInventoryRepository, IStockMovement, IStockMovementRecord, IInventorySummary, IStockMovementQueryOptions } from '../interfaces';
/**
 * Inventory/Stock Movement Repository
 * Repository Pattern: Handles all database operations for Stock Movement entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements IInventoryRepository interface
 */
export declare class StockMovementRepository implements IInventoryRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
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
//# sourceMappingURL=StockMovementRepository.d.ts.map