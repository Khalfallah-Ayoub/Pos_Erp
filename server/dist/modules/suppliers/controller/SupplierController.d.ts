import { Request, Response, NextFunction } from 'express';
import { ISupplierService } from '../interfaces';
/**
 * Supplier Controller
 * Single Responsibility: Handles HTTP requests for supplier management
 */
export declare class SupplierController {
    private readonly supplierService;
    constructor(supplierService: ISupplierService);
    /**
     * POST /api/suppliers
     * Create a new supplier
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers
     * Get all suppliers with pagination
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers/active
     * Get all active suppliers
     */
    getActive: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers/with-debt
     * Get all suppliers with outstanding debt
     */
    getWithDebt: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers/statistics
     * Get supplier statistics
     */
    getStatistics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers/search
     * Search suppliers by name, phone, email, or tax number
     */
    search: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers/:id
     * Get supplier by ID
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers/:id/details
     * Get supplier with relations (purchase orders, payments)
     */
    getDetails: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/suppliers/:id
     * Update supplier
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/suppliers/:id
     * Delete supplier (soft delete)
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/suppliers/:id/activate
     * Activate supplier
     */
    activate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/suppliers/:id/deactivate
     * Deactivate supplier
     */
    deactivate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/suppliers/:id/restore
     * Restore soft-deleted supplier
     */
    restore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/suppliers/:id/balance
     * Get supplier balance
     */
    getBalance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/suppliers/:id/payment
     * Record a payment to supplier
     */
    recordPayment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/suppliers/:id/purchase
     * Record a purchase from supplier
     */
    recordPurchase: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Helper: Handle service errors and convert to HTTP exceptions
     */
    private handleError;
}
//# sourceMappingURL=SupplierController.d.ts.map