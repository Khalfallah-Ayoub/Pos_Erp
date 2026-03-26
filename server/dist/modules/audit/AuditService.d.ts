import { PrismaClient } from '@prisma/client';
/**
 * Audit Service - تسجيل جميع العمليات المهمة
 * بسيط جداً - فقط LOG and GET
 */
export declare class AuditService {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * تسجيل عملية
     */
    log(action: {
        userId?: string;
        action: string;
        entityType?: string;
        entityId?: string;
        details?: any;
    }): Promise<void>;
    /**
     * الحصول على السجل
     */
    getAuditTrail(options?: {
        userId?: string;
        action?: string;
        limit?: number;
        offset?: number;
    }): Promise<any[]>;
    /**
     * إحصار عدد السجلات
     */
    countAuditLogs(userId?: string): Promise<number>;
}
//# sourceMappingURL=AuditService.d.ts.map