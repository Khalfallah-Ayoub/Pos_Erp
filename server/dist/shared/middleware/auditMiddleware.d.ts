import { Request, Response, NextFunction } from 'express';
import { AuditService } from '../../modules/audit/AuditService';
/**
 * Middleware بسيط جداً للتسجيل
 * يسجل فقط المجموعات المهمة: POST, PUT, DELETE
 */
export declare function createAuditMiddleware(auditService: AuditService): (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=auditMiddleware.d.ts.map