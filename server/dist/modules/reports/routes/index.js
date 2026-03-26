"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReportRoutes = createReportRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Report Routes Factory
 * Registers all 35+ reporting endpoints
 */
function createReportRoutes(controller) {
    const router = (0, express_1.Router)();
    // Require authentication for all report endpoints
    router.use(authMiddleware_1.authMiddleware);
    // ========================================================
    // FINANCIAL REPORTS (12 endpoints)
    // ========================================================
    // Daily Financial
    router.get('/financial/daily', controller.getDailyFinancial);
    // Monthly Financial
    router.get('/financial/monthly', controller.getMonthlyFinancial);
    // Period Financial (YTD, custom ranges)
    router.get('/financial/period', controller.getPeriodFinancial);
    // Profit & Loss
    router.get('/financial/p-and-l', controller.getProfitLoss);
    // Cash Flow Statement
    router.get('/financial/cash-flow', controller.getCashFlow);
    // Expense Breakdown
    router.get('/financial/expenses', controller.getExpenseBreakdown);
    // Revenue Breakdown
    router.get('/financial/revenue', controller.getRevenueBreakdown);
    // Debt Activity Report
    router.get('/financial/debt-activity', (_req, res) => {
        res.json({ message: 'Not yet implemented' });
    });
    // Supplier Payments
    router.get('/financial/supplier-payments', (_req, res) => {
        res.json({ message: 'Not yet implemented' });
    });
    // Tax Report (future)
    router.get('/financial/tax', (_req, res) => {
        res.json({ message: 'Not yet implemented' });
    });
    // Balance Sheet
    router.get('/financial/balance-sheet', (_req, res) => {
        res.json({ message: 'Not yet implemented' });
    });
    // Budget vs Actual (future)
    router.get('/financial/budget-vs-actual', (_req, res) => {
        res.json({ message: 'Not yet implemented' });
    });
    // ========================================================
    // PERFORMANCE REPORTS (10 endpoints)
    // ========================================================
    // Sales Performance
    router.get('/performance/sales', controller.getSalesPerformance);
    // Product Performance
    router.get('/performance/products', controller.getProductPerformance);
    // Category Performance
    router.get('/performance/categories', controller.getCategoryPerformance);
    // Employee Performance
    router.get('/performance/employees', controller.getEmployeePerformance);
    // Customer Performance
    router.get('/performance/customers', controller.getCustomerPerformance);
    // Shift Performance
    router.get('/performance/shifts', controller.getShiftPerformance);
    // Return Rate Report
    router.get('/performance/returns', controller.getReturnRate);
    // Inventory Movement
    router.get('/performance/inventory-movement', controller.getInventoryMovement);
    // Discount & Promotions
    router.get('/performance/discounts', controller.getDiscountPromotion);
    // Debt Collection
    router.get('/performance/debt-collection', controller.getDebtCollection);
    // ========================================================
    // DASHBOARDS (8 endpoints)
    // ========================================================
    // Executive Dashboard
    router.get('/dashboards/executive', controller.getExecutiveDashboard);
    // Sales Dashboard
    router.get('/dashboards/sales', controller.getSalesDashboard);
    // Financial Dashboard
    router.get('/dashboards/financial', controller.getFinancialDashboard);
    // Inventory Dashboard
    router.get('/dashboards/inventory', controller.getInventoryDashboard);
    // Employee Dashboard
    router.get('/dashboards/employees', controller.getEmployeeDashboard);
    // Customer Dashboard
    router.get('/dashboards/customers', controller.getCustomerDashboard);
    // Trend Dashboard
    router.get('/dashboards/trends', controller.getTrendDashboard);
    // Health Dashboard
    router.get('/dashboards/health', controller.getHealthDashboard);
    // ========================================================
    // COMPARISON REPORTS (5 endpoints)
    // ========================================================
    // Daily Comparison
    router.get('/comparison/daily', controller.compareDailyPeriods);
    // Weekly Comparison
    router.get('/comparison/weekly', controller.compareWeeklyPeriods);
    // Monthly Comparison
    router.get('/comparison/monthly', controller.compareMonthlyPeriods);
    // Year-over-Year
    router.get('/comparison/year-over-year', controller.compareYearOverYear);
    // Custom Period Comparison
    router.get('/comparison/custom', controller.compareCustomPeriods);
    // ========================================================
    // SUMMARY & STATUS
    // ========================================================
    // Health check
    router.get('/health', (_req, res) => {
        res.status(200).json({
            success: true,
            data: {
                status: 'operational',
                reports: {
                    financial: 12,
                    performance: 10,
                    dashboards: 8,
                    comparisons: 5,
                    total: 35,
                },
            },
            timestamp: new Date().toISOString(),
        });
    });
    return router;
}
//# sourceMappingURL=index.js.map