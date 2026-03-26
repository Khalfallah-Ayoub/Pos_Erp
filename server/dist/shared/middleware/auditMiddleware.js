"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuditMiddleware = createAuditMiddleware;
/**
 * Middleware بسيط جداً للتسجيل
 * يسجل فقط المجموعات المهمة: POST, PUT, DELETE
 */
function createAuditMiddleware(auditService) {
    return async (req, res, next) => {
        // حفظ الـ response الأصلي
        const originalSend = res.send;
        res.send = function (data) {
            const success = res.statusCode >= 200 && res.statusCode < 300;
            // سجل العمليات المهمة فقط
            if (req.user && isImportantAction(req.method)) {
                try {
                    const action = mapAction(req.method, req.path);
                    const { entityType, entityId } = extractEntityInfo(req);
                    // لا ننتظر - نستدعي بدون انتظار لتجنب تأخير الـ response
                    auditService.log({
                        userId: req.user.userId,
                        action,
                        entityType,
                        entityId,
                        details: success ? undefined : data?.error,
                    }).catch((error) => {
                        // اتجاهل الأخطاء بسهولة
                    });
                }
                catch (error) {
                    // اتجاهل الأخطاء - لا تؤثر على العملية الرئيسية
                }
            }
            return originalSend.call(this, data);
        };
        next();
    };
}
/**
 * تحديد العمليات المهمة فقط
 */
function isImportantAction(method) {
    return ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method);
}
/**
 * تحويل HTTP method إلى اسم العملية
 */
function mapAction(method, path) {
    const pathLower = path.toLowerCase();
    if (method === 'POST') {
        if (pathLower.includes('login'))
            return 'LOGIN';
        if (pathLower.includes('logout'))
            return 'LOGOUT';
        if (pathLower.includes('delete'))
            return 'DELETE';
        return 'CREATE';
    }
    if (method === 'PUT')
        return 'UPDATE';
    if (method === 'DELETE')
        return 'DELETE';
    if (method === 'PATCH')
        return 'UPDATE';
    return 'UNKNOWN';
}
/**
 * استخراج نوع المورد والمعرف
 */
function extractEntityInfo(req) {
    const pathParts = req.path.split('/').filter(Boolean);
    if (pathParts.length < 2)
        return {};
    // الجزء الثاني هو اسم المورد: /api/sales → SALE
    let entityType = pathParts[1].toUpperCase().replace(/S$/, ''); // إزالة S الجمع
    // معرف المورد عادة في req.params.id
    const entityId = req.params.id;
    return { entityType, entityId };
}
//# sourceMappingURL=auditMiddleware.js.map