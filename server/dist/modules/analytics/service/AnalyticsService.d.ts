import { IProfitData, IProductProfit, IDashboardKPI, IInventoryPerformance } from '../interfaces/IAnalytics';
import { AnalyticsRepository } from '../repository/AnalyticsRepository';
import { PrismaClient } from '@prisma/client';
/**
 * Analytics Service - Business Logic for Financial Analysis
 */
export declare class AnalyticsService {
    private readonly repository;
    private readonly prisma?;
    constructor(repository: AnalyticsRepository, prisma?: PrismaClient | undefined);
    /**
     * Validate if product exists
     */
    validateProductExists(productId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        name: string;
        code: string | null;
        isActive: boolean;
        costPrice: import("@prisma/client/runtime/library").Decimal;
        sellingPrice: import("@prisma/client/runtime/library").Decimal;
        currentStock: number;
        description: string | null;
        categoryId: string | null;
        preferredSupplierId: string | null;
        wholesalePrice: import("@prisma/client/runtime/library").Decimal | null;
        minStock: number;
        maxStock: number | null;
        unit: string;
        barcode: string | null;
        sku: string | null;
    } | null>;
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