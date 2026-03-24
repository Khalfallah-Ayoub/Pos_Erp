"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSupplierRoutes = createSupplierRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Supplier Routes Factory
 * Factory Pattern: Creates routes with injected controller
 * All routes require authentication
 */
function createSupplierRoutes(supplierController) {
    const router = (0, express_1.Router)();
    // Apply auth middleware for all routes
    router.use(authMiddleware_1.authMiddleware);
    // ==================== Query Routes ====================
    // These specific routes must come before :id to avoid conflicts
    // GET /api/suppliers/active - Get all active suppliers
    router.get('/active', supplierController.getActive);
    // GET /api/suppliers/with-debt - Get suppliers with outstanding debt
    router.get('/with-debt', supplierController.getWithDebt);
    // GET /api/suppliers/statistics - Get supplier statistics
    router.get('/statistics', supplierController.getStatistics);
    // GET /api/suppliers/search?q=query - Search suppliers
    router.get('/search', supplierController.search);
    // ==================== CRUD Routes ====================
    // POST /api/suppliers - Create new supplier
    router.post('/', supplierController.create);
    // GET /api/suppliers - Get all suppliers with pagination
    router.get('/', supplierController.getAll);
    // GET /api/suppliers/:id - Get supplier by ID
    router.get('/:id', supplierController.getById);
    // GET /api/suppliers/:id/details - Get supplier with relations
    router.get('/:id/details', supplierController.getDetails);
    // PUT /api/suppliers/:id - Update supplier
    router.put('/:id', supplierController.update);
    // DELETE /api/suppliers/:id - Delete supplier (soft delete)
    router.delete('/:id', supplierController.delete);
    // ==================== Status Routes ====================
    // POST /api/suppliers/:id/activate - Activate supplier
    router.post('/:id/activate', supplierController.activate);
    // POST /api/suppliers/:id/deactivate - Deactivate supplier
    router.post('/:id/deactivate', supplierController.deactivate);
    // POST /api/suppliers/:id/restore - Restore soft-deleted supplier
    router.post('/:id/restore', supplierController.restore);
    // ==================== Balance Routes ====================
    // GET /api/suppliers/:id/balance - Get supplier balance
    router.get('/:id/balance', supplierController.getBalance);
    // POST /api/suppliers/:id/payment - Record payment to supplier
    router.post('/:id/payment', supplierController.recordPayment);
    // POST /api/suppliers/:id/purchase - Record purchase from supplier
    router.post('/:id/purchase', supplierController.recordPurchase);
    return router;
}
//# sourceMappingURL=supplierRoutes.js.map