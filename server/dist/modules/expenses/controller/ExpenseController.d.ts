import { Request, Response, NextFunction } from 'express';
import { ExpenseService } from '../service';
import { IShiftService } from '../../shifts/interfaces';
/**
 * Expense Controller - HTTP Handling Layer
 */
export declare class ExpenseController {
    private readonly service;
    private readonly shiftService;
    constructor(service: ExpenseService, shiftService: IShiftService);
    /**
     * Create new expense
     * POST /api/expenses
     * Auto-links to current open shift if one exists
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get all expenses
     * GET /api/expenses
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get expense by ID
     * GET /api/expenses/:id
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Update expense
     * PUT /api/expenses/:id
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Mark expense as paid
     * POST /api/expenses/:id/mark-paid
     */
    markAsPaid: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Cancel expense
     * POST /api/expenses/:id/cancel
     */
    cancel: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Delete expense
     * DELETE /api/expenses/:id
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get expenses by category
     * GET /api/expenses/category/:category
     */
    getByCategory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get expenses by status
     * GET /api/expenses/status/:status
     */
    getByStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get expenses by date range
     * GET /api/expenses/date-range?startDate=&endDate=
     */
    getByDateRange: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Search expenses
     * GET /api/expenses/search?q=
     */
    search: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get expense statistics
     * GET /api/expenses/statistics?startDate=&endDate=
     */
    getStatistics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Handle errors and pass to global error handler
     */
    private handleError;
}
//# sourceMappingURL=ExpenseController.d.ts.map