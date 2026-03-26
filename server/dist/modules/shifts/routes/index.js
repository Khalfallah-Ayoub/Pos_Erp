"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createShiftRoutes = createShiftRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Create Shift Routes
 * Using Factory Pattern
 */
function createShiftRoutes(controller) {
    const router = (0, express_1.Router)();
    // Apply authentication middleware
    router.use(authMiddleware_1.authMiddleware);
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
//# sourceMappingURL=index.js.map