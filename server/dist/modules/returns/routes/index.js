"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReturnRoutes = createReturnRoutes;
const express_1 = require("express");
function createReturnRoutes(controller) {
    const router = (0, express_1.Router)();
    // Query routes (specific before generic)
    router.get('/statistics', controller.getStatistics);
    router.get('/by-customer/:customerId', controller.getReturnsByCustomer);
    router.get('/by-status/:status', controller.getReturnsByStatus);
    router.get('/by-sale/:saleId', controller.getReturnsBySale);
    // CRUD routes
    router.post('/', controller.createReturn);
    router.get('/', controller.getAllReturns);
    router.get('/:id', controller.getReturnById);
    router.put('/:id', controller.updateReturn);
    router.delete('/:id', controller.deleteReturn);
    // Processing routes
    router.post('/:id/approve', controller.approveReturn);
    router.post('/:id/reject', controller.rejectReturn);
    router.post('/:id/process-refund', controller.processRefund);
    return router;
}
//# sourceMappingURL=index.js.map