"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditService = void 0;
const config_1 = require("../../config");
/**
 * Audit Service - تسجيل جميع العمليات المهمة
 * بسيط جداً - فقط LOG and GET
 */
class AuditService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * تسجيل عملية
     */
    async log(action) {
        try {
            await this.prisma.activityLog.create({
                data: {
                    userId: action.userId,
                    action: action.action,
                    entityType: action.entityType,
                    entityId: action.entityId,
                    details: action.details ? JSON.stringify(action.details) : undefined,
                    ipAddress: null, // يمكن إضافة لاحقاً إذا لزم
                    userAgent: null,
                },
            });
        }
        catch (error) {
            config_1.logger.error('Failed to log audit', error);
            // لا ترمي خطأ - إذا فش التسجيل لا نوقف العملية الرئيسية
        }
    }
    /**
     * الحصول على السجل
     */
    async getAuditTrail(options) {
        return this.prisma.activityLog.findMany({
            where: {
                userId: options?.userId ? options.userId : undefined,
                action: options?.action ? options.action : undefined,
            },
            orderBy: { createdAt: 'desc' },
            take: options?.limit || 100,
            skip: options?.offset || 0,
        });
    }
    /**
     * إحصار عدد السجلات
     */
    async countAuditLogs(userId) {
        return this.prisma.activityLog.count({
            where: userId ? { userId } : undefined,
        });
    }
}
exports.AuditService = AuditService;
//# sourceMappingURL=AuditService.js.map