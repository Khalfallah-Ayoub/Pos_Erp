"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditController = void 0;
const dto_1 = require("../../shared/dto");
const config_1 = require("../../config");
/**
 * Audit Controller - بسيط جداً
 * فقط عرض السجلات
 */
class AuditController {
    auditService;
    constructor(auditService) {
        this.auditService = auditService;
    }
    /**
     * GET /api/audit-logs
     * الحصول على سجل الأنشطة
     */
    getAuditTrail = async (req, res, next) => {
        try {
            const { userId, action, limit = '100', offset = '0' } = req.query;
            const logs = await this.auditService.getAuditTrail({
                userId: userId,
                action: action,
                limit: parseInt(limit),
                offset: parseInt(offset),
            });
            const total = await this.auditService.countAuditLogs(userId);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success({
                data: logs,
                pagination: {
                    total,
                    limit: parseInt(limit),
                    offset: parseInt(offset),
                },
            }, 'تم جلب السجل'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/audit-logs/my-activity
     * النشاط الخاص بالمستخدم الحالي
     */
    getMyActivity = async (req, res, next) => {
        try {
            const userId = req.user.userId;
            const { limit = '100' } = req.query;
            const logs = await this.auditService.getAuditTrail({
                userId,
                limit: parseInt(limit),
            });
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(logs, 'نشاطك'));
        }
        catch (error) {
            next(error);
        }
    };
}
exports.AuditController = AuditController;
//# sourceMappingURL=AuditController.js.map