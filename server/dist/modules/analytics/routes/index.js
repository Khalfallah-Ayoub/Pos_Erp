"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAnalyticsRoutes = createAnalyticsRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Create Analytics Routes
 */
function createAnalyticsRoutes(controller) {
    const router = (0, express_1.Router)();
    router.use(authMiddleware_1.authMiddleware);
    // Profit endpoints
    router.get('/profit/daily', controller.getDailyProfit);
    router.get('/profit/monthly', controller.getMonthlyProfit);
    router.get('/profit/period', controller.getProfitByPeriod);
    router.get('/profit/product/:productId', controller.getProductProfit);
    // KPI endpoints
    router.get('/kpi/today', controller.getTodayKPI);
    router.get('/kpi/month', controller.getMonthKPI);
    router.get('/kpi/period', controller.getKPIByPeriod);
    // Inventory performance
    router.get('/inventory/performance/:productId', controller.getProductPerformance);
    // Daily summaries
    router.get('/daily-summaries', controller.getDailySummaries);
    return router;
}
//# sourceMappingURL=index.js.map