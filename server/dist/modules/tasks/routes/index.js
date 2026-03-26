"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTaskRoutes = createTaskRoutes;
const express_1 = require("express");
/**
 * Create Task Routes
 * Factory pattern: creates and registers all task routes
 */
function createTaskRoutes(controller) {
    const router = (0, express_1.Router)();
    /**
     * Query routes (MUST come before /:id routes to avoid conflict)
     */
    // Pending tasks
    router.get('/pending', controller.getPendingTasks);
    // Delivery tasks
    router.get('/delivery', controller.getDeliveryTasks);
    /**
     * CRUD routes
     */
    // Create
    router.post('/', controller.create);
    // List all
    router.get('/', controller.getAllTasks);
    /**
     * Routes with specific ID in path
     */
    // Get single task
    router.get('/:id', controller.getTaskById);
    // Update task
    router.put('/:id', controller.updateTask);
    // Delete task
    router.delete('/:id', controller.deleteTask);
    /**
     * Status management routes
     */
    // Assign task to user
    router.post('/:id/assign', controller.assignTask);
    // Pick up task (retrieve from store)
    router.post('/:id/pick-up', controller.pickUpTask);
    // Start task (begin execution)
    router.post('/:id/start', controller.startTask);
    // Complete task
    router.post('/:id/complete', controller.completeTask);
    // Cancel task
    router.post('/:id/cancel', controller.cancelTask);
    /**
     * Status history route
     */
    router.get('/:id/status-history', controller.getStatusHistory);
    /**
     * Customer-specific routes
     */
    // Get tasks by customer
    router.get('/by-customer/:customerId', controller.getTasksByCustomer);
    /**
     * User-specific routes
     */
    // Get tasks assigned to user
    router.get('/assigned-to/:userId', controller.getTasksByAssignedUser);
    return router;
}
//# sourceMappingURL=index.js.map