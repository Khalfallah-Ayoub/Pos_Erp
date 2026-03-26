"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createExpenseRoutes = createExpenseRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Create Expense Routes
 * Using Factory Pattern
 */
function createExpenseRoutes(controller) {
    const router = (0, express_1.Router)();
    // Apply authentication middleware
    router.use(authMiddleware_1.authMiddleware);
    // Query routes (specific before generic)
    router.get('/search', controller.search);
    router.get('/statistics', controller.getStatistics);
    router.get('/category/:category', controller.getByCategory);
    router.get('/status/:status', controller.getByStatus);
    router.get('/date-range', controller.getByDateRange);
    // CRUD routes
    router.post('/', controller.create);
    router.get('/', controller.getAll);
    router.get('/:id', controller.getById);
    router.put('/:id', controller.update);
    // Action routes
    router.post('/:id/mark-paid', controller.markAsPaid);
    router.post('/:id/cancel', controller.cancel);
    router.delete('/:id', controller.delete);
    return router;
}
//# sourceMappingURL=index.js.map