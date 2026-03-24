import { Request, Response, NextFunction } from 'express';
import { IProductService } from '../interfaces';
/**
 * Product Controller
 * Single Responsibility: Handles HTTP requests for product management
 */
export declare class ProductController {
    private readonly productService;
    constructor(productService: IProductService);
    /**
     * POST /api/products
     * Create a new product
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products
     * Get all products with pagination
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/:id
     * Get product by ID
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/code/:code
     * Get product by code
     */
    getByCode: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/barcode/:barcode
     * Get product by barcode
     */
    getByBarcode: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/products/:id
     * Update product
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/products/:id/price-update
     * Update product price (creates history record)
     */
    updatePrice: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/products/:id/reorder-level
     * Update product reorder level
     */
    updateReorderLevel: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/products/:id
     * Delete product (soft delete)
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/products/:id/restore
     * Restore soft-deleted product
     */
    restore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/search
     * Search products by name, code, or barcode
     */
    search: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/:id/price-history
     * Get price history for a product
     */
    getPriceHistory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Helper: Handle service errors and convert to HTTP exceptions
     */
    private handleError;
}
//# sourceMappingURL=ProductController.d.ts.map