"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCustomerRoutes = createCustomerRoutes;
const express_1 = require("express");
const middleware_1 = require("../../../shared/middleware");
/**
 * Create customer routes
 * Order matters: specific routes before generic ones
 * GET queries before GET :id
 */
function createCustomerRoutes(controller) {
    const router = (0, express_1.Router)();
    // ============================================================================
    // AUTH MIDDLEWARE - Apply to all routes
    // ============================================================================
    router.use(middleware_1.authMiddleware);
    // ============================================================================
    // QUERY ROUTES (before :id routes)
    // ============================================================================
    // GET /api/customers/search
    router.get('/search', controller.search);
    // GET /api/customers/with-debt
    router.get('/with-debt', controller.getWithDebt);
    // GET /api/customers/high-value
    router.get('/high-value', controller.getHighValue);
    // GET /api/customers/credit-exceeded
    router.get('/credit-exceeded', controller.getCreditExceeded);
    // GET /api/customers/statistics
    router.get('/statistics', controller.getStatistics);
    // ============================================================================
    // CRUD ROUTES
    // ============================================================================
    // POST /api/customers - Create
    router.post('/', controller.create);
    // GET /api/customers - Get all
    router.get('/', controller.getAll);
    // ============================================================================
    // PARAMETERIZED ROUTES (after generic routes)
    // ============================================================================
    // GET /api/customers/:id/statement
    router.get('/:id/statement', controller.getStatement);
    // POST /api/customers/:id/update-credit-limit
    router.post('/:id/update-credit-limit', controller.updateCreditLimit);
    // POST /api/customers/:id/restore
    router.post('/:id/restore', controller.restore);
    // GET /api/customers/:id
    router.get('/:id', controller.getById);
    // PUT /api/customers/:id - Update
    router.put('/:id', controller.update);
    // DELETE /api/customers/:id - Soft delete
    router.delete('/:id', controller.delete);
    return router;
}
//# sourceMappingURL=index.js.map