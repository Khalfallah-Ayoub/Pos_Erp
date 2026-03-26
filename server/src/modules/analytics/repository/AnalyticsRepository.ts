import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { IProfitData, IProductProfit, IDashboardKPI, IInventoryPerformance } from '../interfaces/IAnalytics';

/**
 * Analytics Repository - Financial & Performance Data
 */
export class AnalyticsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * حساب الأرباح لفترة معينة (مع المصاريف)
   */
  async calculateProfit(startDate: Date, endDate: Date): Promise<IProfitData> {
    // احصل على جميع المبيعات في الفترة
    const sales = await this.prisma.sale.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        status: 'COMPLETED',
      },
      include: {
        items: true,
      },
    });

    // احصل على جميع المصاريف المدفوعة في الفترة
    const expenses = await this.prisma.expense.findMany({
      where: {
        expenseDate: { gte: startDate, lte: endDate },
        status: 'PAID',
        deletedAt: null,
      },
    });

    let totalRevenue = new Decimal(0);
    let totalCost = new Decimal(0);
    let totalExpenses = new Decimal(0);

    // اجمع الإيرادات والتكاليف
    for (const sale of sales) {
      totalRevenue = totalRevenue.plus(sale.total);

      for (const item of sale.items) {
        const cost = new Decimal(item.costPrice).times(item.quantity);
        totalCost = totalCost.plus(cost);
      }
    }

    // اجمع المصاريف
    for (const expense of expenses) {
      totalExpenses = totalExpenses.plus(expense.amount);
    }

    // الربح الصافي = الإيرادات - التكلفة - المصاريف
    const totalProfit = totalRevenue.minus(totalCost).minus(totalExpenses);
    const profitMargin = totalRevenue.gt(0)
      ? Number(totalProfit.dividedBy(totalRevenue).times(100))
      : 0;

    return {
      period: `${startDate.toISOString()} to ${endDate.toISOString()}`,
      startDate,
      endDate,
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin,
    };
  }

  /**
   * الأرباح حسب المنتج
   */
  async getProfitByProduct(productId: string, startDate: Date, endDate: Date): Promise<IProductProfit> {
    const items = await this.prisma.saleItem.findMany({
      where: {
        productId,
        sale: {
          createdAt: { gte: startDate, lte: endDate },
          status: 'COMPLETED',
        },
      },
      include: {
        product: true,
      },
    });

    let totalRevenue = new Decimal(0);
    let totalCost = new Decimal(0);
    let quantitySold = 0;

    for (const item of items) {
      totalRevenue = totalRevenue.plus(item.total);
      totalCost = totalCost.plus(new Decimal(item.costPrice).times(item.quantity));
      quantitySold += item.quantity;
    }

    const totalProfit = totalRevenue.minus(totalCost);
    const profitMargin = totalRevenue.gt(0)
      ? Number(totalProfit.dividedBy(totalRevenue).times(100))
      : 0;

    const product = items[0]?.product;

    return {
      productId,
      productName: product?.name || 'Unknown',
      quantitySold,
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin,
    };
  }

  /**
   * معايير KPI للـ Dashboard
   */
  async getDashboardKPI(startDate: Date, endDate: Date): Promise<IDashboardKPI> {
    const profit = await this.calculateProfit(startDate, endDate);

    const [totalSales, productsActive, lowStockProducts] = await Promise.all([
      this.prisma.sale.count({
        where: {
          createdAt: { gte: startDate, lte: endDate },
          status: 'COMPLETED',
        },
      }),
      this.prisma.product.count({ where: { isActive: true, deletedAt: null } }),
      this.prisma.product.count({
        where: { currentStock: { lte: 0 } },
      }),
    ]);

    return {
      period: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
      totalRevenue: profit.totalRevenue,
      totalSales,
      totalCost: profit.totalCost,
      totalProfit: profit.totalProfit,
      profitMargin: profit.profitMargin,
      productsActive,
      lowStockProducts,
    };
  }

  /**
   * أداء المنتج
   */
  async getInventoryPerformance(productId: string): Promise<IInventoryPerformance> {
    const product = await this.prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });

    // احسب عدد الوحدات المباعة
    const salesData = await this.prisma.saleItem.aggregate({
      where: { productId },
      _sum: { quantity: true },
    });

    const unitsSold = salesData._sum.quantity || 0;
    const costInvested = new Decimal(product.costPrice).times(unitsSold);

    // احسب إجمالي الإيرادات من هذا المنتج
    const revenueData = await this.prisma.saleItem.aggregate({
      where: { productId },
      _sum: { total: true },
    });

    const valueReturned = new Decimal(revenueData._sum.total || 0);
    const roi = valueReturned.gt(0)
      ? Number(valueReturned.minus(costInvested).dividedBy(costInvested).times(100))
      : 0;

    // Turnover ratio = units sold / average stock
    const turnoverRatio = product.currentStock > 0 ? unitsSold / product.currentStock : 0;

    return {
      productId,
      productName: product.name,
      unitsSold,
      turnoverRatio,
      costInvested,
      valueReturned,
      roi,
    };
  }

  /**
   * الأرباح اليومية
   */
  async getDailySummaries(startDate: Date, endDate: Date) {
    return this.prisma.dailySummary.findMany({
      where: {
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: 'asc' },
    });
  }
}
