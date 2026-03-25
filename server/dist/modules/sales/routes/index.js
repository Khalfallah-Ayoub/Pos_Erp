"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSaleRoutes = createSaleRoutes;
const express_1 = require("express");
const middleware_1 = require("../../../shared/middleware");
/**
 * Sale routes factory
 * Creates and configures Express router with all sale endpoints
 */
function createSaleRoutes(controller) {
    const router = (0, express_1.Router)();
    // Apply auth middleware to all routes
    router.use(middleware_1.authMiddleware);
    // ==================== QUERY ROUTES (must come before :id routes) ====================
    /**
     * GET /sales/search?q=...
     * Search sales by invoice number or customer name
     */
    router.get('/search', controller.search);
    /**
     * GET /sales/by-date-range?startDate=...&endDate=...
     * Get sales within date range
     */
    router.get('/by-date-range', controller.getByDateRange);
    /**
     * GET /sales/by-status/:status
     * Get sales by status (PENDING, COMPLETED, CANCELLED, REFUNDED)
     */
    router.get('/by-status/:status', controller.getByStatus);
    /**
     * GET /sales/pending-payment
     * Get sales with pending payment
     */
    router.get('/pending-payment', controller.getPendingPayment);
    /**
     * GET /sales/statistics
     * Get sales statistics
     */
    router.get('/statistics', controller.getStatistics);
    /**
     * GET /sales/daily-stats
     * Get daily sales statistics
     */
    router.get('/daily-stats', controller.getDailyStats);
    /**
     * GET /sales/by-customer/:customerId
     * Get sales by customer
     */
    router.get('/by-customer/:customerId', controller.getByCustomer);
    // ==================== CRUD ROUTES ====================
    /**
     * POST /sales
     * Create new sale (invoice)
     */
    router.post('/', controller.create);
    /**
     * GET /sales
     * Get all sales with pagination
     */
    router.get('/', controller.getAll);
    // ==================== PARAMETERIZED ROUTES (must come last) ====================
    /**
     * GET /sales/:id/balance
     * Get balance info for sale
     */
    router.get('/:id/balance', controller.getBalance);
    /**
     * POST /sales/:id/record-payment
     * Record payment for sale
     */
    router.post('/:id/record-payment', controller.recordPayment);
    /**
     * POST /sales/:id/cancel
     * Cancel sale
     */
    router.post('/:id/cancel', controller.cancel);
    /**
     * PUT /sales/:id
     * Update sale (notes only)
     */
    router.put('/:id', controller.update);
    /**
     * GET /sales/:id
     * Get sale by ID
     */
    router.get('/:id', controller.getById);
    return router;
}
//# sourceMappingURL=index.js.map