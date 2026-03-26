import { Request, Response, NextFunction } from 'express';
import { IReportService } from '../interfaces/IReport';
/**
 * Report Controller
 * HTTP handlers for all reporting endpoints
 */
export declare class ReportController {
    private readonly reportService;
    constructor(reportService: IReportService);
    /**
     * GET /api/reports/financial/daily?date=YYYY-MM-DD
     */
    getDailyFinancial: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/financial/monthly?year=2026&month=3
     */
    getMonthlyFinancial: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/financial/period?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getPeriodFinancial: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/financial/p-and-l?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getProfitLoss: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/financial/cash-flow?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getCashFlow: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/financial/expenses?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getExpenseBreakdown: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/financial/revenue?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getRevenueBreakdown: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/performance/sales?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getSalesPerformance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getProductPerformance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getCategoryPerformance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getEmployeePerformance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getCustomerPerformance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getShiftPerformance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getReturnRate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getInventoryMovement: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getDiscountPromotion: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getDebtCollection: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/dashboards/executive?period=today|week|month|year
     */
    getExecutiveDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/dashboards/sales?period=today|week|month|year
     */
    getSalesDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/dashboards/financial?period=today|week|month|year
     */
    getFinancialDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/reports/dashboards/trends?days=30
     */
    getTrendDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getInventoryDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getEmployeeDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getCustomerDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getHealthDashboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    compareDailyPeriods: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    compareWeeklyPeriods: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    compareMonthlyPeriods: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    compareYearOverYear: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    compareCustomPeriods: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=ReportController.d.ts.map