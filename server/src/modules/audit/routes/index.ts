import { Router } from 'express';
import { AuditController } from '../AuditController';
import { authMiddleware } from '../../../shared/middleware/authMiddleware';

/**
 * Audit Routes - بسيط جداً
 */
export function createAuditRoutes(controller: AuditController): Router {
  const router = Router();

  // جميع routes تحتاج auth
  router.use(authMiddleware);

  // الحصول على السجل (Admin only - يمكن إضافة validation لاحقاً)
  router.get('/', controller.getAuditTrail);

  // النشاط الشخصي للمستخدم الحالي
  router.get('/my-activity', controller.getMyActivity);

  return router;
}
