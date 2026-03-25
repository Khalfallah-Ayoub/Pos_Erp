import { Router } from 'express';
import { DebtController } from '../controller';
import { authMiddleware } from '../../../shared/middleware';

/**
 * Debt routes factory
 * Creates and configures Express router with all debt endpoints
 */
export function createDebtRoutes(controller: DebtController): Router {
  const router = Router();

  // Apply auth middleware to all routes
  router.use(authMiddleware);

  // ==================== QUERY ROUTES (must come before :id routes) ====================

  /**
   * GET /debts/search?q=...
   * Search debts by customer name or debt ID
   */
  router.get('/search', controller.search);

  /**
   * GET /debts/overdue
   * Get overdue debts (past due date and not paid)
   */
  router.get('/overdue', controller.getOverdue);

  /**
   * GET /debts/by-status/:status
   * Get debts by status (PENDING, PARTIALLY_PAID, PAID, CANCELLED)
   */
  router.get('/by-status/:status', controller.getByStatus);

  /**
   * GET /debts/aging-report
   * Get aging report for all customers or specific customer
   */
  router.get('/aging-report', controller.getAgingReport);

  /**
   * GET /debts/statistics
   * Get debt statistics
   */
  router.get('/statistics', controller.getStatistics);

  /**
   * GET /debts/by-customer/:customerId
   * Get debts for a specific customer
   */
  router.get('/by-customer/:customerId', controller.getByCustomer);

  // ==================== CRUD ROUTES ====================

  /**
   * POST /debts
   * Create new debt
   */
  router.post('/', controller.create);

  /**
   * GET /debts
   * Get all debts with pagination
   */
  router.get('/', controller.getAll);

  // ==================== PARAMETERIZED ROUTES (must come last) ====================

  /**
   * POST /debts/:id/record-payment
   * Record payment for debt
   */
  router.post('/:id/record-payment', controller.recordPayment);

  /**
   * POST /debts/:id/restore
   * Restore deleted debt
   */
  router.post('/:id/restore', controller.restore);

  /**
   * PUT /debts/:id
   * Update debt (due date, notes only)
   */
  router.put('/:id', controller.update);

  /**
   * DELETE /debts/:id
   * Delete debt (soft delete)
   */
  router.delete('/:id', controller.delete);

  /**
   * GET /debts/:id
   * Get debt by ID
   */
  router.get('/:id', controller.getById);

  return router;
}
