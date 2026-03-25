import { IProfitData, IProductProfit, IDashboardKPI, IInventoryPerformance } from '../interfaces/IAnalytics';
import { AnalyticsRepository } from '../repository/AnalyticsRepository';
import { PrismaClient } from '@prisma/client';

/**
 * Analytics Service - Business Logic for Financial Analysis
 */
export class AnalyticsService {
  constructor(private readonly repository: AnalyticsRepository, private readonly prisma?: PrismaClient) {}

  /**
   * Validate if product exists
   */
  async validateProductExists(productId: string) {
    if (!this.prisma) return null;
    return this.prisma.product.findUnique({
      where: { id: productId },
    });
  }

  /**
   * حساب الأرباح للفترة الحالية
   */
  async calculateProfit(startDate: Date, endDate: Date): Promise<IProfitData> {
    return this.repository.calculateProfit(startDate, endDate);
  }

  /**
   * الأرباح اليومية
   */
  async getDailyProfit(date: Date): Promise<IProfitData> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.calculateProfit(startOfDay, endOfDay);
  }

  /**
   * الأرباح الشهرية
   */
  async getMonthlyProfit(year: number, month: number): Promise<IProfitData> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    return this.calculateProfit(startDate, endDate);
  }

  /**
   * أرباح المنتج
   */
  async getProductProfit(productId: string, startDate: Date, endDate: Date): Promise<IProductProfit> {
    return this.repository.getProfitByProduct(productId, startDate, endDate);
  }

  /**
   * Dashboard KPI
   */
  async getDashboardKPI(startDate: Date, endDate: Date): Promise<IDashboardKPI> {
    return this.repository.getDashboardKPI(startDate, endDate);
  }

  /**
   * KPI لـ Today
   */
  async getTodayKPI(): Promise<IDashboardKPI> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    return this.getDashboardKPI(today, endOfDay);
  }

  /**
   * KPI لـ This Month
   */
  async getMonthKPI(): Promise<IDashboardKPI> {
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    return this.getDashboardKPI(startDate, endDate);
  }

  /**
   * أداء المخزون
   */
  async getInventoryPerformance(productId: string): Promise<IInventoryPerformance> {
    return this.repository.getInventoryPerformance(productId);
  }

  /**
   * الملخصات اليومية
   */
  async getDailySummaries(startDate: Date, endDate: Date) {
    return this.repository.getDailySummaries(startDate, endDate);
  }
}
