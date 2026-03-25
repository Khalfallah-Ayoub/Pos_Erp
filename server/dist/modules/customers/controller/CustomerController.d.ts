import { Request, Response, NextFunction } from 'express';
import { ICustomerService } from '../interfaces';
export declare class CustomerController {
    private readonly customerService;
    constructor(customerService: ICustomerService);
    /**
     * POST /api/customers
     * Create new customer
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers
     * Get all customers with pagination
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers/:id
     * Get customer by ID
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/customers/:id
     * Update customer
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/customers/:id
     * Soft delete customer
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/customers/:id/restore
     * Restore deleted customer
     */
    restore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers/search
     * Search customers by name or phone
     */
    search: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers/with-debt
     * Get customers with outstanding debt
     */
    getWithDebt: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers/high-value
     * Get top spending customers
     */
    getHighValue: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers/credit-exceeded
     * Get customers with exceeded credit limits
     */
    getCreditExceeded: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/customers/:id/update-credit-limit
     * Update customer credit limit
     */
    updateCreditLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers/:id/statement
     * Get customer account statement
     */
    getStatement: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/customers/statistics
     * Get system-wide customer statistics
     */
    getStatistics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Convert service errors to HTTP exceptions
     */
    private handleError;
}
//# sourceMappingURL=CustomerController.d.ts.map