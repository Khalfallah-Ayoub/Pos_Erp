import { Request, Response, NextFunction } from 'express';
import { IShiftService } from '../interfaces';
import { IReportService } from '../../reports/interfaces/IReport';
/**
 * Shift Controller - HTTP Request Handlers
 */
export declare class ShiftController {
    private readonly service;
    private readonly reportService?;
    constructor(service: IShiftService, reportService?: IReportService | undefined);
    /**
     * ① POST /api/shifts - Open new shift
     */
    openShift: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * ② GET /api/shifts/current - Get current active shift
     */
    getCurrentShift: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * ③ GET /api/shifts/:id - Get shift by ID
     */
    getShiftById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * ④ GET /api/shifts - Get all shifts with filters
     */
    getAllShifts: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * ⑤ POST /api/shifts/:id/close - Close shift
     */
    closeShift: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * ⑥ POST /api/shifts/:id/reconcile - Reconcile (Admin approval)
     */
    reconcileShift: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * ⑦ POST /api/shifts/:id/reopen - Reopen shift
     */
    reopenShift: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * ⑧ GET /api/shifts/:id/summary - Get shift summary
     */
    getShiftSummary: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=ShiftController.d.ts.map