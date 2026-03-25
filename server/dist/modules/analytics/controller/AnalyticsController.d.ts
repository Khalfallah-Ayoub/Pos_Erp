import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from '../service/AnalyticsService';
/**
 * Analytics Controller
 */
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    /**
     * GET /api/analytics/profit/daily - الأرباح اليومية
     */
    getDailyProfit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/profit/monthly - الأرباح الشهرية
     */
    getMonthlyProfit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/profit/period - الأرباح لفترة معينة
     */
    getProfitByPeriod: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/profit/product/:productId - أرباح المنتج
     */
    getProductProfit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/kpi/today - KPI لليوم
     */
    getTodayKPI: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/kpi/month - KPI للشهر
     */
    getMonthKPI: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/kpi/period - KPI لفترة معينة
     */
    getKPIByPeriod: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/inventory/performance/:productId - أداء المنتج
     */
    getProductPerformance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/analytics/daily-summaries - الملخصات اليومية
     */
    getDailySummaries: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=AnalyticsController.d.ts.map