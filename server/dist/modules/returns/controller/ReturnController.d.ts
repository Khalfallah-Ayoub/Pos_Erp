import { Request, Response, NextFunction } from 'express';
import { IReturnService } from '../interfaces';
export declare class ReturnController {
    private readonly service;
    constructor(service: IReturnService);
    /**
     * POST /api/returns
     * Create a new return
     */
    createReturn: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/returns/:id
     * Get a return by ID
     */
    getReturnById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/returns
     * Get all returns with pagination
     */
    getAllReturns: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/returns/:id
     * Update a return (only PENDING returns)
     */
    updateReturn: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/returns/:id
     * Delete (soft) a return
     */
    deleteReturn: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/returns/by-customer/:customerId
     * Get returns for a specific customer
     */
    getReturnsByCustomer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/returns/by-status/:status
     * Get returns filtered by status
     */
    getReturnsByStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/returns/by-sale/:saleId
     * Get all returns for a specific sale
     */
    getReturnsBySale: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/returns/:id/approve
     * Approve a return
     */
    approveReturn: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/returns/:id/reject
     * Reject a return
     */
    rejectReturn: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/returns/:id/process-refund
     * Process refund for approved return
     */
    processRefund: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/returns/statistics
     * Get return statistics
     */
    getStatistics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    private handleError;
}
//# sourceMappingURL=ReturnController.d.ts.map