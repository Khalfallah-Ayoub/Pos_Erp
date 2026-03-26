import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { IProfitData, IProductProfit, IDashboardKPI, IInventoryPerformance } from '../interfaces/IAnalytics';
/**
 * Analytics Repository - Financial & Performance Data
 */
export declare class AnalyticsRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * حساب الأرباح لفترة معينة (مع المصاريف)
     */
    calculateProfit(startDate: Date, endDate: Date): Promise<IProfitData>;
    /**
     * الأرباح حسب المنتج
     */
    getProfitByProduct(productId: string, startDate: Date, endDate: Date): Promise<IProductProfit>;
    /**
     * معايير KPI للـ Dashboard
     */
    getDashboardKPI(startDate: Date, endDate: Date): Promise<IDashboardKPI>;
    /**
     * أداء المنتج
     */
    getInventoryPerformance(productId: string): Promise<IInventoryPerformance>;
    /**
     * الأرباح اليومية
     */
    getDailySummaries(startDate: Date, endDate: Date): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        date: Date;
        totalRevenue: Decimal;
        totalCost: Decimal;
        totalSales: number;
        grossProfit: Decimal;
        cashReceived: Decimal;
        deferredAmount: Decimal;
        deliveries: number;
        newCustomers: number;
    }[]>;
}
//# sourceMappingURL=AnalyticsRepository.d.ts.map