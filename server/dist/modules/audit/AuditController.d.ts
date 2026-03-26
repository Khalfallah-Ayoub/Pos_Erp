import { Request, Response, NextFunction } from 'express';
import { AuditService } from './AuditService';
/**
 * Audit Controller - بسيط جداً
 * فقط عرض السجلات
 */
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    /**
     * GET /api/audit-logs
     * الحصول على سجل الأنشطة
     */
    getAuditTrail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/audit-logs/my-activity
     * النشاط الخاص بالمستخدم الحالي
     */
    getMyActivity: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=AuditController.d.ts.map