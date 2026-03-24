import { IInventoryService, IInventoryRepository, IProductRepository, IStockMovement, IInventorySummary } from '../interfaces';
/**
 * Custom Error Classes for Inventory Operations
 */
export declare class InsufficientStockError extends Error {
    constructor(productId: string, available: number, required: number);
}
export declare class ProductNotFoundError extends Error {
    constructor(id: string);
}
export declare class InvalidQuantityError extends Error {
    constructor(message: string);
}
/**
 * Inventory Service Implementation
 *
 * Design Patterns Applied:
 * - Repository Pattern: Data access abstraction via IInventoryRepository
 * - Service Layer Pattern: Business logic encapsulation
 * - Transaction-like behavior for stock movements
 *
 * SOLID Principles Applied:
 * - Single Responsibility: Only handles inventory/stock business logic
 * - Open/Closed: Extensible via interface, closed for modification
 * - Dependency Inversion: Depends on IInventoryRepository and IProductRepository abstractions
 */
export declare class InventoryService implements IInventoryService {
    private readonly inventoryRepository;
    private readonly productRepository;
    constructor(inventoryRepository: IInventoryRepository, productRepository: IProductRepository);
    /**
     * Add stock to product
     * Validates product exists and quantity is positive
     */
    addStock(productId: string, quantity: number, reason: string, reference?: string): Promise<IStockMovement>;
    /**
     * Remove stock from product
     * Validates product exists, quantity is positive, and sufficient stock available
     */
    removeStock(productId: string, quantity: number, reason: string, reference?: string): Promise<IStockMovement>;
    /**
     * Adjust stock to specific quantity
     * Calculates difference and records appropriate movement
     */
    adjustStock(productId: string, newQuantity: number, reason: string): Promise<IStockMovement>;
    /**
     * Transfer stock from one product to another
     * Validates both products exist, quantity is positive, and source has sufficient stock
     */
    transferStock(fromProductId: string, toProductId: string, quantity: number, reason: string): Promise<void>;
    /**
     * Get current stock balance for a product
     */
    getCurrentBalance(productId: string): Promise<number>;
    /**
     * Get stock movements with pagination
     */
    getMovements(productId: string, page?: number, limit?: number): Promise<{
        movements: IStockMovement[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    /**
     * Get movements by type (PURCHASE, SALE, RETURN, etc.)
     */
    getMovementsByType(productId: string, type: string): Promise<IStockMovement[]>;
    /**
     * Get recent movement history for a product
     */
    getMovementHistory(productId: string, limit?: number): Promise<IStockMovement[]>;
    /**
     * Get inventory summary across all products
     */
    getInventorySummary(): Promise<IInventorySummary>;
    /**
     * Get comprehensive inventory report
     */
    getInventoryReport(): Promise<any>;
    /**
     * Get total inventory value
     */
    getInventoryValue(): Promise<{
        totalValue: number;
        averageValue: number;
    }>;
    /**
     * Validate sufficient stock is available
     */
    validateSufficientStock(productId: string, requiredQuantity: number): Promise<void>;
    /**
     * Validate product exists
     */
    validateProductExists(productId: string): Promise<void>;
}
//# sourceMappingURL=InventoryService.d.ts.map