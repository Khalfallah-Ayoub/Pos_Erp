import { Router } from 'express';
import { StockController } from '../controller';
import { authMiddleware } from '../../../shared/middleware/authMiddleware';

/**
 * Factory Function - Create Stock Routes
 * ينشئ جميع الـ routes للـ Stock Management module
 */
export function createStockRoutes(controller: StockController): Router {
  const router = Router();

  // ==================== AUTH MIDDLEWARE ====================
  // جميع الـ routes تتطلب مصادقة
  router.use(authMiddleware);

  // ==================== STOCK OPERATIONS ====================

  /**
   * Stock Manipulation Routes
   * الـ routes التي تعدل المخزون
   */
  // روت محدد قبل الـ parameterized
  router.post('/transfer', controller.transfer);

  // الـ parameterized routes
  router.post('/:productId/add', controller.add);
  router.post('/:productId/remove', controller.remove);
  router.post('/:productId/adjust', controller.adjust);

  // ==================== STOCK QUERIES ====================

  /**
   * Stock Query Routes
   * الـ routes التي تسترجع بيانات المخزون
   */
  // محددة قبل الـ parameterized
  router.get('/balances', controller.getBalances);
  router.get('/valuation', controller.getValuation);
  router.get('/summary', controller.getSummary);
  router.get('/low-stock', controller.getLowStock);
  router.get('/overstock', controller.getOverstock);

  // ==================== ALERTS ====================

  /**
   * Alert Routes
   * الـ routes المتعلقة بالتنبيهات
   */
  router.get('/alerts/critical', controller.getCriticalAlerts);
  router.get('/alerts/warning', controller.getWarningAlerts);

  // ==================== PRODUCT-SPECIFIC ROUTES ====================

  /**
   * Product-Specific Routes
   * الـ routes المتعلقة بمنتج محدد
   */
  router.get('/:productId/balance', controller.getBalance);
  router.get('/:productId/movements', controller.getMovements);
  router.get('/:productId/balance-history', controller.getBalanceHistory);

  return router;
}
