import { Router } from 'express';
import { AnalyticsController } from '../controller/AnalyticsController';
import { authMiddleware } from '../../../shared/middleware/authMiddleware';

/**
 * Create Analytics Routes
 */
export function createAnalyticsRoutes(controller: AnalyticsController): Router {
  const router = Router();

  router.use(authMiddleware);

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
