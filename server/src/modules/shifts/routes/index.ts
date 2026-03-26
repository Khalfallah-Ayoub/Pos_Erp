import { Router } from 'express';
import { ShiftController } from '../controller';
import { authMiddleware } from '../../../shared/middleware/authMiddleware';

/**
 * Create Shift Routes
 * Using Factory Pattern
 */
export function createShiftRoutes(controller: ShiftController): Router {
  const router = Router();

  // Apply authentication middleware
  router.use(authMiddleware);

  // Query routes (specific before generic)
  router.get('/current', controller.getCurrentShift);
  router.get('/:id/summary', controller.getShiftSummary);

  // CRUD routes
  router.post('/', controller.openShift);
  router.get('/', controller.getAllShifts);
  router.get('/:id', controller.getShiftById);

  // Action routes
  router.post('/:id/close', controller.closeShift);
  router.post('/:id/reconcile', controller.reconcileShift);
  router.post('/:id/reopen', controller.reopenShift);

  return router;
}
