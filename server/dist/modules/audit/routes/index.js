"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuditRoutes = createAuditRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Audit Routes - بسيط جداً
 */
function createAuditRoutes(controller) {
    const router = (0, express_1.Router)();
    // جميع routes تحتاج auth
    router.use(authMiddleware_1.authMiddleware);
    // الحصول على السجل (Admin only - يمكن إضافة validation لاحقاً)
    router.get('/', controller.getAuditTrail);
    // النشاط الشخصي للمستخدم الحالي
    router.get('/my-activity', controller.getMyActivity);
    return router;
}
//# sourceMappingURL=index.js.map