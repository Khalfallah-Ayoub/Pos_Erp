import { IProfitData, IProductProfit, IDashboardKPI, IInventoryPerformance } from '../interfaces/IAnalytics';
import { AnalyticsRepository } from '../repository/AnalyticsRepository';
/**
 * Analytics Service - Business Logic for Financial Analysis
 */
export declare class AnalyticsService {
    private readonly repository;
    constructor(repository: AnalyticsRepository);
    /**
     * حساب الأرباح للفترة الحالية
     */
    calculateProfit(startDate: Date, endDate: Date): Promise<IProfitData>;
    /**
     * الأرباح اليومية
     */
    getDailyProfit(date: Date): Promise<IProfitData>;
    /**
     * الأرباح الشهرية
     */
    getMonthlyProfit(year: number, month: number): Promise<IProfitData>;
    /**
     * أرباح المنتج
     */
    getProductProfit(productId: string, startDate: Date, endDate: Date): Promise<IProductProfit>;
    /**
     * Dashboard KPI
     */
    getDashboardKPI(startDate: Date, endDate: Date): Promise<IDashboardKPI>;
    /**
     * KPI لـ Today
     */
    getTodayKPI(): Promise<IDashboardKPI>;
    /**
     * KPI لـ This Month
     */
    getMonthKPI(): Promise<IDashboardKPI>;
    /**
     * أداء المخزون
     */
    getInventoryPerformance(productId: string): Promise<IInventoryPerformance>;
    /**
     * الملخصات اليومية
     */
    getDailySummaries(startDate: Date, endDate: Date): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        date: Date;
        totalRevenue: import("@prisma/client/runtime/library").Decimal;
        totalCost: import("@prisma/client/runtime/library").Decimal;
        totalSales: number;
        grossProfit: import("@prisma/client/runtime/library").Decimal;
        cashReceived: import("@prisma/client/runtime/library").Decimal;
        deferredAmount: import("@prisma/client/runtime/library").Decimal;
        deliveries: number;
        newCustomers: number;
    }[]>;
}
//# sourceMappingURL=AnalyticsService.d.ts.map