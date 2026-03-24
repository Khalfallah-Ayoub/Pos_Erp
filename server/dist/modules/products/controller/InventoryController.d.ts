import { Request, Response, NextFunction } from 'express';
import { IInventoryService, IProductService } from '../interfaces';
/**
 * Inventory Controller
 * Single Responsibility: Handles HTTP requests for inventory/stock management
 */
export declare class InventoryController {
    private readonly inventoryService;
    private readonly productService;
    constructor(inventoryService: IInventoryService, productService: IProductService);
    /**
     * POST /api/products/:id/inventory/add
     * Add stock to a product
     */
    addStock: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/products/:id/inventory/remove
     * Remove stock from a product
     */
    removeStock: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/products/:id/inventory/adjust
     * Adjust stock (add or subtract)
     */
    adjustStock: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/products/inventory/transfer
     * Transfer stock between products
     */
    transfer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/:id/inventory/balance
     * Get current stock balance for a product
     */
    getBalance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/:id/movements
     * Get stock movements for a product with pagination
     */
    getMovements: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/:id/movements/by-type
     * Get stock movements filtered by type
     */
    getMovementsByType: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/inventory/low-stock
     * Get all products with stock below reorder level
     */
    getLowStock: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/inventory/summary
     * Get inventory summary statistics
     */
    getSummary: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/inventory/report
     * Get comprehensive inventory report
     */
    getReport: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Helper: Handle service errors and convert to HTTP exceptions
     */
    private handleError;
}
//# sourceMappingURL=InventoryController.d.ts.map