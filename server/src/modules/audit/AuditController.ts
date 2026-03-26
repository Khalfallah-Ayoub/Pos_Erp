import { Request, Response, NextFunction } from 'express';
import { AuditService } from './AuditService';
import { ResponseDto } from '../../shared/dto';
import { HTTP_STATUS } from '../../config';

/**
 * Audit Controller - بسيط جداً
 * فقط عرض السجلات
 */
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  /**
   * GET /api/audit-logs
   * الحصول على سجل الأنشطة
   */
  getAuditTrail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, action, limit = '100', offset = '0' } = req.query;

      const logs = await this.auditService.getAuditTrail({
        userId: userId as string,
        action: action as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });

      const total = await this.auditService.countAuditLogs(userId as string);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(
          {
            data: logs,
            pagination: {
              total,
              limit: parseInt(limit as string),
              offset: parseInt(offset as string),
            },
          },
          'تم جلب السجل'
        )
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/audit-logs/my-activity
   * النشاط الخاص بالمستخدم الحالي
   */
  getMyActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const { limit = '100' } = req.query;

      const logs = await this.auditService.getAuditTrail({
        userId,
        limit: parseInt(limit as string),
      });

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(logs, 'نشاطك'));
    } catch (error) {
      next(error);
    }
  };
}
