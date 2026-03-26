"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
/**
 * Report Repository
 * Complex queries for all financial, performance, and dashboard data
 */
class ReportRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    // ========== SALES QUERIES ==========
    async getSalesByDateRange(startDate, endDate, includeDeleted = false) {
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
    async getSalesByCustomer(customerId, startDate, endDate) {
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
    async getSalesByEmployee(employeeId, startDate, endDate) {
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
    async getSalesCount(startDate, endDate, status) {
        return this.prisma.sale.count({
            where: {
                createdAt: { gte: startDate, lte: endDate },
                status: status ? status : 'COMPLETED',
            },
        });
    }
    async getTotalSalesAmount(startDate, endDate, status) {
        const sales = await this.prisma.sale.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
                status: status ? status : 'COMPLETED',
            },
            select: { total: true },
        });
        let total = new library_1.Decimal(0);
        for (const sale of sales) {
            total = total.plus(sale.total);
        }
        return total;
    }
    async getTotalCOGS(startDate, endDate) {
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
        let total = new library_1.Decimal(0);
        for (const item of items) {
            total = total.plus(new library_1.Decimal(item.costPrice).times(item.quantity));
        }
        return total;
    }
    async getSalesByPaymentMethod(startDate, endDate) {
        return (await this.prisma.$queryRaw `
      SELECT
        "paymentMethod",
        COUNT(*)::integer as count,
        SUM("total") as amount
      FROM "sales"
      WHERE "createdAt" >= ${startDate}
        AND "createdAt" <= ${endDate}
        AND "status" = 'COMPLETED'
      GROUP BY "paymentMethod"
    `);
    }
    async getTopProducts(startDate, endDate, limit) {
        const results = (await this.prisma.$queryRaw `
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
    `);
        return results;
    }
    async getTopCustomers(startDate, endDate, limit) {
        return (await this.prisma.$queryRaw `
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
    `);
    }
    async getTopEmployees(startDate, endDate, limit, metricType) {
        return (await this.prisma.$queryRaw `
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
    `);
    }
    // ========== EXPENSE QUERIES ==========
    async getExpensesByDateRange(startDate, endDate) {
        return this.prisma.expense.findMany({
            where: {
                expenseDate: { gte: startDate, lte: endDate },
                deletedAt: null,
            },
            orderBy: { expenseDate: 'asc' },
        });
    }
    async getTotalExpenses(startDate, endDate) {
        const expenses = await this.prisma.expense.findMany({
            where: {
                expenseDate: { gte: startDate, lte: endDate },
                status: 'PAID',
                deletedAt: null,
            },
            select: { amount: true },
        });
        let total = new library_1.Decimal(0);
        for (const exp of expenses) {
            total = total.plus(exp.amount);
        }
        return total;
    }
    async getExpensesByCategory(startDate, endDate) {
        return (await this.prisma.$queryRaw `
      SELECT
        "category",
        COUNT(*)::integer as count,
        SUM("amount") as total
      FROM "expenses"
      WHERE "expenseDate" >= ${startDate}
        AND "expenseDate" <= ${endDate}
      GROUP BY "category"
      ORDER BY total DESC
    `);
    }
    // ========== DEBT QUERIES ==========
    async getTotalOutstandingDebt(asOfDate) {
        const debts = await this.prisma.debt.findMany({
            where: {
                status: { in: ['PENDING', 'PARTIALLY_PAID'] },
                createdAt: asOfDate ? { lte: asOfDate } : undefined,
            },
            select: { remainingAmount: true },
        });
        let total = new library_1.Decimal(0);
        for (const debt of debts) {
            total = total.plus(debt.remainingAmount);
        }
        return total;
    }
    async getDebtsByStatus(status, asOfDate) {
        return this.prisma.debt.findMany({
            where: {
                status: status,
                createdAt: asOfDate ? { lte: asOfDate } : undefined,
            },
            include: {
                customer: true,
            },
        });
    }
    async getOverdueDebts(asOfDate) {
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
    async getDebtAgingReport(asOfDate) {
        const today = asOfDate || new Date();
        return (await this.prisma.$queryRaw `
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
    `);
    }
    async getDebtPayments(startDate, endDate) {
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
    async getTotalDebtPayments(startDate, endDate) {
        const payments = await this.prisma.debtPayment.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            select: { amount: true },
        });
        let total = new library_1.Decimal(0);
        for (const payment of payments) {
            total = total.plus(payment.amount);
        }
        return total;
    }
    // ========== RETURN QUERIES ==========
    async getTotalReturns(startDate, endDate) {
        const returns = await this.prisma.saleReturn.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
                status: 'COMPLETED',
            },
            select: { totalRefund: true },
        });
        let total = new library_1.Decimal(0);
        for (const ret of returns) {
            total = total.plus(ret.totalRefund);
        }
        return total;
    }
    async getReturnsByDateRange(startDate, endDate) {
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
    async getReturnCount(startDate, endDate) {
        return this.prisma.saleReturn.count({
            where: {
                createdAt: { gte: startDate, lte: endDate },
                status: 'COMPLETED',
            },
        });
    }
    async getReturnsByReason(startDate, endDate) {
        return (await this.prisma.$queryRaw `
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
    `);
    }
    async getTopReturnedProducts(startDate, endDate, limit) {
        return (await this.prisma.$queryRaw `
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
    `);
    }
    async getReturnsByRefundMethod(startDate, endDate) {
        return (await this.prisma.$queryRaw `
      SELECT
        "refund_method" as method,
        COUNT(*)::integer as count,
        SUM("totalRefund") as amount
      FROM "customer_returns"
      WHERE "createdAt" >= ${startDate}
        AND "createdAt" <= ${endDate}
        AND "status" = 'COMPLETED'
      GROUP BY "refund_method"
    `);
    }
    // ========== INVENTORY QUERIES ==========
    async getStockMovements(startDate, endDate) {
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
    async getStockMovementsByType(type, startDate, endDate) {
        return this.prisma.stockMovement.findMany({
            where: {
                type: type,
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                product: true,
            },
        });
    }
    // Overload for aggregating all movements by type for a period
    async getStockMovementSummary(startDate, endDate) {
        return (await this.prisma.$queryRaw `
      SELECT
        "type",
        COUNT(*)::integer as count,
        SUM("quantity")::integer as totalQuantity
      FROM "stock_movements"
      WHERE "createdAt" >= ${startDate}
        AND "createdAt" <= ${endDate}
      GROUP BY "type"
      ORDER BY "type"
    `);
    }
    async getProductVelocity(startDate, endDate) {
        return (await this.prisma.$queryRaw `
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
    `);
    }
    async getTotalInventoryValue(costBased) {
        const products = await this.prisma.product.findMany({
            where: {
                deletedAt: null,
            },
            select: {
                currentStock: true,
                costPrice: costBased,
                sellingPrice: !costBased,
            },
        });
        let total = new library_1.Decimal(0);
        for (const prod of products) {
            const price = costBased ? prod.costPrice : prod.sellingPrice;
            total = total.plus(new library_1.Decimal(price).times(prod.currentStock));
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
    async getDeadStockProducts() {
        return await this.prisma.$queryRaw `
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
    async getShiftsByDateRange(startDate, endDate) {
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
    async getShiftsByEmployee(employeeId, startDate, endDate) {
        return this.prisma.shift.findMany({
            where: {
                openedById: employeeId,
                openedAt: { gte: startDate, lte: endDate },
                deletedAt: null,
            },
        });
    }
    async getCashDiscrepancies(startDate, endDate) {
        return await this.prisma.$queryRaw `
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
    async getClosedShiftsCount(startDate, endDate) {
        return this.prisma.shift.count({
            where: {
                openedAt: { gte: startDate, lte: endDate },
                status: 'CLOSED',
                deletedAt: null,
            },
        });
    }
    // ========== CUSTOMER QUERIES ==========
    async getTotalCustomers(onlyActive, asOfDate) {
        return this.prisma.customer.count({
            where: {
                isActive: onlyActive,
                createdAt: asOfDate ? { lte: asOfDate } : undefined,
                deletedAt: null,
            },
        });
    }
    async getNewCustomers(startDate, endDate) {
        return this.prisma.customer.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
                deletedAt: null,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getActiveCustomers(days, asOfDate) {
        const sinceDate = asOfDate
            ? new Date(asOfDate.getTime() - days * 24 * 60 * 60 * 1000)
            : new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        return this.prisma.$queryRaw `
      SELECT DISTINCT c.*
      FROM "customers" c
      LEFT JOIN "sales" s ON c."id" = s."customerId"
      WHERE s."createdAt" >= ${sinceDate}
        AND c."deletedAt" IS NULL
    `;
    }
    async getCustomerByValue(asOfDate) {
        return this.prisma.$queryRaw `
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
    async getCashReceipts(startDate, endDate) {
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
        let total = new library_1.Decimal(0);
        if (cashSales._sum.paidAmount)
            total = total.plus(cashSales._sum.paidAmount);
        if (debtPayments._sum.amount)
            total = total.plus(debtPayments._sum.amount);
        return total;
    }
    async getCashPayments(startDate, endDate) {
        const expenses = await this.prisma.expense.aggregate({
            where: {
                expenseDate: { gte: startDate, lte: endDate },
                status: 'PAID',
                deletedAt: null,
            },
            _sum: { amount: true },
        });
        return expenses._sum.amount || new library_1.Decimal(0);
    }
    async getOpeningCash(date) {
        const shift = await this.prisma.shift.findFirst({
            where: {
                openedAt: { lte: date },
                closedAt: { gte: date },
                status: 'OPEN',
                deletedAt: null,
            },
        });
        if (shift)
            return shift.openingCash;
        const previousShift = await this.prisma.shift.findFirst({
            where: {
                closedAt: { lt: date },
                status: 'CLOSED',
                deletedAt: null,
            },
            orderBy: { closedAt: 'desc' },
        });
        return previousShift?.actualCash || new library_1.Decimal(0);
    }
    async getClosingCash(date) {
        const shift = await this.prisma.shift.findFirst({
            where: {
                closedAt: { gte: date },
                status: 'CLOSED',
                deletedAt: null,
            },
            orderBy: { closedAt: 'asc' },
        });
        return shift?.actualCash || new library_1.Decimal(0);
    }
    // ========== CATEGORY QUERIES ==========
    async getSalesByCategory(startDate, endDate) {
        return (await this.prisma.$queryRaw `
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
    `);
    }
    async getTotalSupplierPayments(startDate, endDate) {
        const payments = await this.prisma.purchasePayment.aggregate({
            where: {
                paidAt: { gte: startDate, lte: endDate },
                deletedAt: null,
            },
            _sum: { amount: true },
        });
        return payments._sum.amount || new library_1.Decimal(0);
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
    async getSupplierPaymentsBySupplier(startDate, endDate) {
        return this.prisma.$queryRaw `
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
exports.ReportRepository = ReportRepository;
//# sourceMappingURL=ReportRepository.js.map