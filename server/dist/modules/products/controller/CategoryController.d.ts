import { Request, Response, NextFunction } from 'express';
import { ICategoryService } from '../interfaces';
/**
 * Category Controller
 * Single Responsibility: Handles HTTP requests for product category management
 */
export declare class CategoryController {
    private readonly categoryService;
    constructor(categoryService: ICategoryService);
    /**
     * POST /api/products/categories
     * Create a new product category
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/categories
     * Get all product categories with pagination
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/categories/:id
     * Get category by ID
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/categories/:id/products
     * Get all products in a category
     */
    getProducts: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/products/categories/tree
     * Get category hierarchical tree structure
     */
    getTree: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/products/categories/:id
     * Update product category
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/products/categories/:id
     * Delete product category (soft delete)
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/products/categories/:id/restore
     * Restore soft-deleted product category
     */
    restore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Helper: Handle service errors and convert to HTTP exceptions
     */
    private handleError;
}
//# sourceMappingURL=CategoryController.d.ts.map