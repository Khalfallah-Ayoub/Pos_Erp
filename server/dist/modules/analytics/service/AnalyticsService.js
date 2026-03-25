"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
/**
 * Analytics Service - Business Logic for Financial Analysis
 */
class AnalyticsService {
    repository;
    prisma;
    constructor(repository, prisma) {
        this.repository = repository;
        this.prisma = prisma;
    }
    /**
     * Validate if product exists
     */
    async validateProductExists(productId) {
        if (!this.prisma)
            return null;
        return this.prisma.product.findUnique({
            where: { id: productId },
        });
    }
    /**
     * حساب الأرباح للفترة الحالية
     */
    async calculateProfit(startDate, endDate) {
        return this.repository.calculateProfit(startDate, endDate);
    }
    /**
     * الأرباح اليومية
     */
    async getDailyProfit(date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        return this.calculateProfit(startOfDay, endOfDay);
    }
    /**
     * الأرباح الشهرية
     */
    async getMonthlyProfit(year, month) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);
        return this.calculateProfit(startDate, endDate);
    }
    /**
     * أرباح المنتج
     */
    async getProductProfit(productId, startDate, endDate) {
        return this.repository.getProfitByProduct(productId, startDate, endDate);
    }
    /**
     * Dashboard KPI
     */
    async getDashboardKPI(startDate, endDate) {
        return this.repository.getDashboardKPI(startDate, endDate);
    }
    /**
     * KPI لـ Today
     */
    async getTodayKPI() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);
        return this.getDashboardKPI(today, endOfDay);
    }
    /**
     * KPI لـ This Month
     */
    async getMonthKPI() {
        const today = new Date();
        const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        return this.getDashboardKPI(startDate, endDate);
    }
    /**
     * أداء المخزون
     */
    async getInventoryPerformance(productId) {
        return this.repository.getInventoryPerformance(productId);
    }
    /**
     * الملخصات اليومية
     */
    async getDailySummaries(startDate, endDate) {
        return this.repository.getDailySummaries(startDate, endDate);
    }
}
exports.AnalyticsService = AnalyticsService;
//# sourceMappingURL=AnalyticsService.js.map