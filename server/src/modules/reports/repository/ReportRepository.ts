import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { IReportRepository } from '../interfaces/IReport';

/**
 * Report Repository
 * Complex queries for all financial, performance, and dashboard data
 */
export class ReportRepository implements IReportRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // ========== SALES QUERIES ==========

  async getSalesByDateRange(startDate: Date, endDate: Date, includeDeleted = false) {
    return this.prisma.sale.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        ...(includeDeleted ? {} : { status: { not: 'CANCELLED' } }),
        status: 'COMPLETED',
      },
      include: {
        items: true,
        customer: true,
        seller: true,
        shift: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getSalesByCustomer(customerId: string, startDate?: Date, endDate?: Date) {
    return this.prisma.sale.findMany({
      where: {
        customerId,
        createdAt: startDate && endDate ? { gte: startDate, lte: endDate } : undefined,
        status: 'COMPLETED',
      },
      include: {
        items: true,
      },
    });
  }

  async getSalesByEmployee(employeeId: string, startDate?: Date, endDate?: Date) {
    return this.prisma.sale.findMany({
      where: {
        sellerId: employeeId,
        createdAt: startDate && endDate ? { gte: startDate, lte: endDate } : undefined,
        status: 'COMPLETED',
      },
      include: {
        items: true,
      },
    });
  }

  async getSalesCount(startDate: Date, endDate: Date, status?: string) {
    return this.prisma.sale.count({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        status: status ? (status as any) : 'COMPLETED',
      },
    });
  }

  async getTotalSalesAmount(startDate: Date, endDate: Date, status?: string) {
    const sales = await this.prisma.sale.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        status: status ? (status as any) : 'COMPLETED',
      },
      select: { total: true },
    });

    let total = new Decimal(0);
    for (const sale of sales) {
      total = total.plus(sale.total);
    }
    return total;
  }

  async getTotalCOGS(startDate: Date, endDate: Date) {
    const items = await this.prisma.saleItem.findMany({
      where: {
        sale: {
          createdAt: { gte: startDate, lte: endDate },
          status: 'COMPLETED',
        },
      },
      select: {
        costPrice: true,
        quantity: true,
      },
    });

    let total = new Decimal(0);
    for (const item of items) {
      total = total.plus(new Decimal(item.costPrice).times(item.quantity));
    }
    return total;
  }

  async getSalesByPaymentMethod(startDate: Date, endDate: Date): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        "paymentMethod",
        COUNT(*)::integer as count,
        SUM("total") as amount
      FROM "sales"
      WHERE "createdAt" >= ${startDate}
        AND "createdAt" <= ${endDate}
        AND "status" = 'COMPLETED'
      GROUP BY "paymentMethod"
    `) as any[];
  }

  async getTopProducts(startDate: Date, endDate: Date, limit: number): Promise<any[]> {
    const results = (await this.prisma.$queryRaw`
      SELECT
        p."id",
        p."name",
        p."code",
        COUNT(si."id")::integer as "unitsSold",
        SUM(si."total") as revenue,
        SUM(si."total") - SUM(si."costPrice" * si."quantity") as profit
      FROM "products" p
      LEFT JOIN "sale_items" si ON p."id" = si."productId"
      LEFT JOIN "sales" s ON si."saleId" = s."id"
      WHERE s."createdAt" >= ${startDate}
        AND s."createdAt" <= ${endDate}
        AND s."status" = 'COMPLETED'
      GROUP BY p."id", p."name", p."code"
      ORDER BY revenue DESC
      LIMIT ${limit}
    `) as any[];
    return results;
  }

  async getTopCustomers(startDate: Date, endDate: Date, limit: number): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        c."id",
        c."name",
        COUNT(s."id")::integer as "purchaseCount",
        SUM(s."total") as "totalSpent"
      FROM "customers" c
      LEFT JOIN "sales" s ON c."id" = s."customerId"
      WHERE s."createdAt" >= ${startDate}
        AND s."createdAt" <= ${endDate}
        AND s."status" = 'COMPLETED'
      GROUP BY c."id", c."name"
      ORDER BY "totalSpent" DESC
      LIMIT ${limit}
    `) as any[];
  }

  async getTopEmployees(startDate: Date, endDate: Date, limit: number, metricType: string): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        u."id",
        u."full_name" as name,
        COUNT(s."id")::integer as "salesCount",
        SUM(s."total") as "totalSales",
        AVG(s."total") as "avgPerSale"
      FROM "users" u
      LEFT JOIN "sales" s ON u."id" = s."sellerId"
      WHERE s."createdAt" >= ${startDate}
        AND s."createdAt" <= ${endDate}
        AND s."status" = 'COMPLETED'
      GROUP BY u."id", u."full_name"
      ORDER BY "totalSales" DESC
      LIMIT ${limit}
    `) as any[];
  }

  // ========== EXPENSE QUERIES ==========

  async getExpensesByDateRange(startDate: Date, endDate: Date) {
    return this.prisma.expense.findMany({
      where: {
        expenseDate: { gte: startDate, lte: endDate },
        deletedAt: null,
      },
      orderBy: { expenseDate: 'asc' },
    });
  }

  async getTotalExpenses(startDate: Date, endDate: Date) {
    const expenses = await this.prisma.expense.findMany({
      where: {
        expenseDate: { gte: startDate, lte: endDate },
        status: 'PAID',
        deletedAt: null,
      },
      select: { amount: true },
    });

    let total = new Decimal(0);
    for (const exp of expenses) {
      total = total.plus(exp.amount);
    }
    return total;
  }

  async getExpensesByCategory(startDate: Date, endDate: Date): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        "category",
        COUNT(*)::integer as count,
        SUM("amount") as total
      FROM "expenses"
      WHERE "expenseDate" >= ${startDate}
        AND "expenseDate" <= ${endDate}
      GROUP BY "category"
      ORDER BY total DESC
    `) as any[];
  }

  // ========== DEBT QUERIES ==========

  async getTotalOutstandingDebt(asOfDate?: Date) {
    const debts = await this.prisma.debt.findMany({
      where: {
        status: { in: ['PENDING', 'PARTIALLY_PAID'] },
        createdAt: asOfDate ? { lte: asOfDate } : undefined,
      },
      select: { remainingAmount: true },
    });

    let total = new Decimal(0);
    for (const debt of debts) {
      total = total.plus(debt.remainingAmount);
    }
    return total;
  }

  async getDebtsByStatus(status: string, asOfDate?: Date) {
    return this.prisma.debt.findMany({
      where: {
        status: status as any,
        createdAt: asOfDate ? { lte: asOfDate } : undefined,
      },
      include: {
        customer: true,
      },
    });
  }

  async getOverdueDebts(asOfDate?: Date) {
    const today = asOfDate || new Date();
    return this.prisma.debt.findMany({
      where: {
        status: { in: ['PENDING', 'PARTIALLY_PAID'] },
        dueDate: { lt: today },
        createdAt: { lte: today },
      },
      include: {
        customer: true,
      },
    });
  }

  async getDebtAgingReport(asOfDate?: Date): Promise<any[]> {
    const today = asOfDate || new Date();
    return (await this.prisma.$queryRaw`
      SELECT
        CASE
          WHEN "dueDate" >= ${today} THEN 'Current'
          WHEN "dueDate" >= ${new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)} THEN '30-60 days'
          WHEN "dueDate" >= ${new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000)} THEN '60-90 days'
          ELSE '90+ days'
        END as bucket,
        SUM("remainingAmount") as amount,
        COUNT(*)::integer as count
      FROM "debts"
      WHERE "status" IN ('PENDING', 'PARTIALLY_PAID')
        AND "createdAt" <= ${today}
      GROUP BY bucket
      ORDER BY bucket
    `) as any[];
  }

  async getDebtPayments(startDate: Date, endDate: Date) {
    return this.prisma.debtPayment.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        debt: {
          include: {
            customer: true,
          },
        },
      },
    });
  }

  async getTotalDebtPayments(startDate: Date, endDate: Date) {
    const payments = await this.prisma.debtPayment.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
      },
      select: { amount: true },
    });

    let total = new Decimal(0);
    for (const payment of payments) {
      total = total.plus(payment.amount);
    }
    return total;
  }

  // ========== RETURN QUERIES ==========

  async getTotalReturns(startDate: Date, endDate: Date) {
    const returns = await this.prisma.saleReturn.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        status: 'COMPLETED',
      },
      select: { totalRefund: true },
    });

    let total = new Decimal(0);
    for (const ret of returns) {
      total = total.plus(ret.totalRefund);
    }
    return total;
  }

  async getReturnsByDateRange(startDate: Date, endDate: Date): Promise<any[]> {
    return this.prisma.saleReturn.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        status: 'COMPLETED',
      },
      include: {
        customer: true,
        sale: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getReturnCount(startDate: Date, endDate: Date) {
    return this.prisma.saleReturn.count({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        status: 'COMPLETED',
      },
    });
  }

  async getReturnsByReason(startDate: Date, endDate: Date): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        "reason",
        COUNT(*)::integer as count,
        AVG("totalRefund") as "avgRefund"
      FROM "customer_returns"
      WHERE "createdAt" >= ${startDate}
        AND "createdAt" <= ${endDate}
        AND "status" = 'COMPLETED'
      GROUP BY "reason"
      ORDER BY count DESC
    `) as any[];
  }

  async getTopReturnedProducts(startDate: Date, endDate: Date, limit: number): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        p."id",
        p."name",
        COUNT(cri."id")::integer as "returnCount",
        SUM(cri."quantity")::integer as "totalQuantity"
      FROM "products" p
      LEFT JOIN "customer_return_items" cri ON p."id" = cri."productId"
      LEFT JOIN "customer_returns" cr ON cri."saleReturnId" = cr."id"
      WHERE cr."createdAt" >= ${startDate}
        AND cr."createdAt" <= ${endDate}
        AND cr."status" = 'COMPLETED'
      GROUP BY p."id", p."name"
      ORDER BY "returnCount" DESC
      LIMIT ${limit}
    `) as any[];
  }

  async getReturnsByRefundMethod(startDate: Date, endDate: Date): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        "refund_method" as method,
        COUNT(*)::integer as count,
        SUM("totalRefund") as amount
      FROM "customer_returns"
      WHERE "createdAt" >= ${startDate}
        AND "createdAt" <= ${endDate}
        AND "status" = 'COMPLETED'
      GROUP BY "refund_method"
    `) as any[];
  }

  // ========== INVENTORY QUERIES ==========

  async getStockMovements(startDate: Date, endDate: Date) {
    return this.prisma.stockMovement.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        product: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getStockMovementsByType(type: string, startDate: Date, endDate: Date) {
    return this.prisma.stockMovement.findMany({
      where: {
        type: type as any,
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        product: true,
      },
    });
  }

  // Overload for aggregating all movements by type for a period
  async getStockMovementSummary(startDate: Date, endDate: Date): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        "type",
        COUNT(*)::integer as count,
        SUM("quantity")::integer as totalQuantity
      FROM "stock_movements"
      WHERE "createdAt" >= ${startDate}
        AND "createdAt" <= ${endDate}
      GROUP BY "type"
      ORDER BY "type"
    `) as any[];
  }

  async getProductVelocity(startDate: Date, endDate: Date): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        p."id",
        p."name",
        COUNT(DISTINCT si."saleId")::integer as "saleCounts",
        SUM(si."quantity")::integer as "unitsSold",
        p."currentStock",
        CASE
          WHEN COUNT(si."saleId") > 4 OR SUM(si."quantity") > 100 THEN 'Fast'
          WHEN COUNT(si."saleId") > 2 OR SUM(si."quantity") > 30 THEN 'Medium'
          WHEN COUNT(si."saleId") > 0 THEN 'Slow'
          ELSE 'Dead'
        END as velocity
      FROM "products" p
      LEFT JOIN "sale_items" si ON p."id" = si."productId"
      LEFT JOIN "sales" s ON si."saleId" = s."id"
      WHERE s."createdAt" >= ${startDate}
        AND s."createdAt" <= ${endDate}
      GROUP BY p."id", p."name", p."currentStock"
      ORDER BY "unitsSold" DESC
    `) as any[];
  }

  async getTotalInventoryValue(costBased: boolean) {
    const products = await this.prisma.product.findMany({
      where: {
        deletedAt: null,
      },
      select: {
        currentStock: true,
        costPrice: costBased,
        sellingPrice: !costBased as any,
      },
    });

    let total = new Decimal(0);
    for (const prod of products) {
      const price = costBased ? prod.costPrice : prod.sellingPrice;
      total = total.plus(new Decimal(price).times(prod.currentStock));
    }
    return total;
  }

  async getLowStockProducts() {
    return this.prisma.product.findMany({
      where: {
        currentStock: {
          lte: this.prisma.product.fields.minStock,
        },
        deletedAt: null,
      },
      orderBy: { currentStock: 'asc' },
    });
  }

  async getDeadStockProducts(): Promise<any[]> {
    return await this.prisma.$queryRaw`
      SELECT
        p.*
      FROM "products" p
      LEFT JOIN "sale_items" si ON p."id" = si."productId"
      WHERE si."id" IS NULL
        AND p."deletedAt" IS NULL
        AND p."createdAt" < NOW() - INTERVAL '90 days'
    `;
  }

  // ========== SHIFT QUERIES ==========

  async getShiftsByDateRange(startDate: Date, endDate: Date) {
    return this.prisma.shift.findMany({
      where: {
        openedAt: { gte: startDate, lte: endDate },
        status: 'CLOSED',
        deletedAt: null,
      },
      include: {
        openedBy: true,
        closedBy: true,
      },
      orderBy: { openedAt: 'asc' },
    });
  }

  async getShiftsByEmployee(employeeId: string, startDate: Date, endDate: Date) {
    return this.prisma.shift.findMany({
      where: {
        openedById: employeeId,
        openedAt: { gte: startDate, lte: endDate },
        deletedAt: null,
      },
    });
  }

  async getCashDiscrepancies(startDate: Date, endDate: Date): Promise<any[]> {
    return await this.prisma.$queryRaw`
      SELECT
        "id",
        "openedAt",
        "closingCash",
        "expectedCash",
        "cashDifference",
        ROUND(CAST(ABS("cashDifference") AS NUMERIC) / NULLIF(CAST("expectedCash" AS NUMERIC), 0) * 100, 2) as "discrepancyPercent"
      FROM "shifts"
      WHERE "openedAt" >= ${startDate}
        AND "openedAt" <= ${endDate}
        AND "status" = 'CLOSED'
        AND "closingCash" IS NOT NULL
        AND "deletedAt" IS NULL
      ORDER BY "discrepancyPercent" DESC
    `;
  }

  async getClosedShiftsCount(startDate: Date, endDate: Date) {
    return this.prisma.shift.count({
      where: {
        openedAt: { gte: startDate, lte: endDate },
        status: 'CLOSED',
        deletedAt: null,
      },
    });
  }

  // ========== CUSTOMER QUERIES ==========

  async getTotalCustomers(onlyActive: boolean, asOfDate?: Date) {
    return this.prisma.customer.count({
      where: {
        isActive: onlyActive,
        createdAt: asOfDate ? { lte: asOfDate } : undefined,
        deletedAt: null,
      },
    });
  }

  async getNewCustomers(startDate: Date, endDate: Date) {
    return this.prisma.customer.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getActiveCustomers(days: number, asOfDate?: Date): Promise<any[]> {
    const sinceDate = asOfDate
      ? new Date(asOfDate.getTime() - days * 24 * 60 * 60 * 1000)
      : new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    return this.prisma.$queryRaw`
      SELECT DISTINCT c.*
      FROM "customers" c
      LEFT JOIN "sales" s ON c."id" = s."customerId"
      WHERE s."createdAt" >= ${sinceDate}
        AND c."deletedAt" IS NULL
    `;
  }

  async getCustomerByValue(asOfDate?: Date): Promise<any[]> {
    return this.prisma.$queryRaw`
      SELECT
        "customerId" as id,
        COUNT(*)::integer as "purchaseCount",
        SUM("total") as "totalSpent",
        CASE
          WHEN SUM("total") > 5000 THEN 'High'
          WHEN SUM("total") > 1000 THEN 'Medium'
          ELSE 'Low'
        END as segment
      FROM "sales"
      WHERE "deletedAt" IS NULL
        AND "status" = 'COMPLETED'
        AND "createdAt" <= ${asOfDate || new Date()}
      GROUP BY "customerId"
      ORDER BY "totalSpent" DESC
    `;
  }

  // ========== CASH FLOW QUERIES ==========

  async getCashReceipts(startDate: Date, endDate: Date) {
    // CASH sales + debt payments
    const [cashSales, debtPayments] = await Promise.all([
      this.prisma.sale.aggregate({
        where: {
          createdAt: { gte: startDate, lte: endDate },
          paymentMethod: { in: ['CASH', 'CARD', 'TRANSFER'] },
          status: 'COMPLETED',
        },
        _sum: { paidAmount: true },
      }),
      this.prisma.debtPayment.aggregate({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        _sum: { amount: true },
      }),
    ]);

    let total = new Decimal(0);
    if (cashSales._sum.paidAmount) total = total.plus(cashSales._sum.paidAmount);
    if (debtPayments._sum.amount) total = total.plus(debtPayments._sum.amount);
    return total;
  }

  async getCashPayments(startDate: Date, endDate: Date) {
    const expenses = await this.prisma.expense.aggregate({
      where: {
        expenseDate: { gte: startDate, lte: endDate },
        status: 'PAID',
        deletedAt: null,
      },
      _sum: { amount: true },
    });

    return expenses._sum.amount || new Decimal(0);
  }

  async getOpeningCash(date: Date) {
    const shift = await this.prisma.shift.findFirst({
      where: {
        openedAt: { lte: date },
        closedAt: { gte: date },
        status: 'OPEN',
        deletedAt: null,
      },
    });

    if (shift) return shift.openingCash;

    const previousShift = await this.prisma.shift.findFirst({
      where: {
        closedAt: { lt: date },
        status: 'CLOSED',
        deletedAt: null,
      },
      orderBy: { closedAt: 'desc' },
    });

    return previousShift?.actualCash || new Decimal(0);
  }

  async getClosingCash(date: Date) {
    const shift = await this.prisma.shift.findFirst({
      where: {
        closedAt: { gte: date },
        status: 'CLOSED',
        deletedAt: null,
      },
      orderBy: { closedAt: 'asc' },
    });

    return shift?.actualCash || new Decimal(0);
  }

  // ========== CATEGORY QUERIES ==========

  async getSalesByCategory(startDate: Date, endDate: Date): Promise<any[]> {
    return (await this.prisma.$queryRaw`
      SELECT
        c."id",
        c."name",
        COUNT(si."id")::integer as "unitsSold",
        SUM(si."total") as revenue,
        SUM(si."total") - SUM(si."costPrice" * si."quantity") as profit
      FROM "categories" c
      LEFT JOIN "products" p ON c."id" = p."categoryId"
      LEFT JOIN "sale_items" si ON p."id" = si."productId"
      LEFT JOIN "sales" s ON si."saleId" = s."id"
      WHERE s."createdAt" >= ${startDate}
        AND s."createdAt" <= ${endDate}
        AND s."status" = 'COMPLETED'
      GROUP BY c."id", c."name"
      ORDER BY revenue DESC
    `) as any[];
  }

  async getTotalSupplierPayments(startDate: Date, endDate: Date) {
    const payments = await this.prisma.purchasePayment.aggregate({
      where: {
        paidAt: { gte: startDate, lte: endDate },
        deletedAt: null,
      },
      _sum: { amount: true },
    });

    return payments._sum.amount || new Decimal(0);
  }

  async getSupplierOutstandings() {
    return this.prisma.supplier.findMany({
      where: {
        balance: { gt: 0 },
        isActive: true,
        deletedAt: null,
      },
      orderBy: { balance: 'desc' },
    });
  }

  async getSupplierPaymentsBySupplier(startDate: Date, endDate: Date): Promise<any[]> {
    return this.prisma.$queryRaw`
      SELECT
        s."id",
        s."name",
        SUM(pp."amount") as "totalPaid",
        COUNT(pp."id")::integer as "paymentCount"
      FROM "suppliers" s
      LEFT JOIN "supplier_payments" pp ON s."id" = pp."supplierId"
      WHERE pp."paidAt" >= ${startDate}
        AND pp."paidAt" <= ${endDate}
        AND pp."deletedAt" IS NULL
      GROUP BY s."id", s."name"
      ORDER BY "totalPaid" DESC
    `;
  }
}
