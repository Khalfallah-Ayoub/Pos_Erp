"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDeviceRoutes = void 0;
exports.createNotificationRoutes = createNotificationRoutes;
const express_1 = require("express");
const middleware_1 = require("../../../shared/middleware");
// Import device routes
var deviceRoutes_1 = require("./deviceRoutes");
Object.defineProperty(exports, "createDeviceRoutes", { enumerable: true, get: function () { return deviceRoutes_1.createDeviceRoutes; } });
/**
 * Notification Routes Factory
 * Factory Pattern: ينشئ Express Router مع جميع endpoints
 */
function createNotificationRoutes(controller) {
    const router = (0, express_1.Router)();
    // ✅ تطبيق middleware المصادقة على جميع الـ routes
    router.use(middleware_1.authMiddleware);
    // ============================================================================
    // Query Routes (محددة قبل المعاملات العامة - important for routing)
    // ============================================================================
    // GET /api/notifications/stats
    router.get('/stats', controller.getStats);
    // GET /api/notifications/unread/count
    router.get('/unread/count', controller.getUnreadCount);
    // GET /api/notifications/oldest-unread
    router.get('/oldest-unread', controller.getOldestUnread);
    // GET /api/notifications/average-read-time
    router.get('/average-read-time', controller.getAverageReadTime);
    // GET /api/notifications/search?startDate=...&endDate=...
    router.get('/search', controller.getByDateRange);
    // GET /api/notifications/by-type/:type
    router.get('/by-type/:type', controller.getByType);
    // POST /api/notifications/send
    router.post('/send', controller.createAndSend);
    // ============================================================================
    // CRUD Routes
    // ============================================================================
    // POST /api/notifications
    router.post('/', controller.create);
    // GET /api/notifications
    router.get('/', controller.getAll);
    // GET /api/notifications/:id/details
    router.get('/:id/details', controller.getDetails);
    // PUT /api/notifications/:id/read
    router.put('/:id/read', controller.markAsRead);
    // GET /api/notifications/:id
    router.get('/:id', controller.getById);
    // ============================================================================
    // Mark & Delete Routes
    // ============================================================================
    // PUT /api/notifications/read-all
    router.put('/read-all', controller.markAllAsRead);
    // DELETE /api/notifications
    router.delete('/', controller.deleteAllRead);
    // DELETE /api/notifications/:id
    router.delete('/:id', controller.delete);
    return router;
}
//# sourceMappingURL=index.js.map