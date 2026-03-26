import { Router } from 'express';
import { authMiddleware } from '../../../shared/middleware';
import { PurchaseOrderController } from '../controller';

/**
 * Create Purchase Order Routes
 * Factory pattern: Creates and configures all routes
 */
export function createPurchaseOrderRoutes(controller: PurchaseOrderController): Router {
  const router = Router();

  // ============================================================
  // Middleware
  // ============================================================
  router.use(authMiddleware);

  // ============================================================
  // Query-based routes (BEFORE param-based routes)
  // ============================================================

  // Search
  router.get('/search', controller.search);

  // Analytics
  router.get('/analytics', controller.getAnalytics);

  // ============================================================
  // Param-based routes (Filter by supplier, status)
  // ============================================================

  router.get('/supplier/:supplierId', controller.getBySupplierId);
  router.get('/status/:status', controller.getByStatus);

  // ============================================================
  // CRUD Operations
  // ============================================================

  // Create
  router.post('/', controller.create);

  // Get all
  router.get('/', controller.getAll);

  // Get by ID (with details)
  router.get('/:id', controller.getById);

  // Update
  router.put('/:id', controller.update);

  // Delete (soft delete)
  router.delete('/:id', controller.delete);

  // Restore
  router.post('/:id/restore', controller.restore);

  // ============================================================
  // Status Transitions
  // ============================================================

  // Approve
  router.post('/:id/approve', controller.approve);

  // Order
  router.post('/:id/order', controller.order);

  // Receive
  router.post('/:id/receive', controller.receive);

  // Cancel
  router.post('/:id/cancel', controller.cancel);

  // ============================================================
  // Items Management
  // ============================================================

  // Get items
  router.get('/:id/items', controller.getItems);

  // Add item
  router.post('/:id/items', controller.addItem);

  // Update item
  router.put('/:id/items/:itemId', controller.updateItem);

  // Receive item (update received quantity)
  router.post('/:id/items/:itemId/receive', controller.receiveItem);

  // Remove item
  router.delete('/:id/items/:itemId', controller.removeItem);

  // ============================================================
  // Payments Management
  // ============================================================

  // Get payments
  router.get('/:id/payments', controller.getPayments);

  // Record payment
  router.post('/:id/payments', controller.recordPayment);

  return router;
}
