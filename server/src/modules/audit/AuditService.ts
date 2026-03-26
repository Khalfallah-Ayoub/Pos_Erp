import { PrismaClient } from '@prisma/client';
import { logger } from '../../config';

/**
 * Audit Service - تسجيل جميع العمليات المهمة
 * بسيط جداً - فقط LOG and GET
 */
export class AuditService {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * تسجيل عملية
   */
  async log(action: {
    userId?: string;
    action: string;           // LOGIN, CREATE_SALE, DELETE_PRODUCT, etc
    entityType?: string;      // SALE, PRODUCT, CUSTOMER, etc
    entityId?: string;        // معرف السجل
    details?: any;
  }): Promise<void> {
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
    } catch (error) {
      logger.error('Failed to log audit', error);
      // لا ترمي خطأ - إذا فش التسجيل لا نوقف العملية الرئيسية
    }
  }

  /**
   * الحصول على السجل
   */
  async getAuditTrail(options?: {
    userId?: string;
    action?: string;
    limit?: number;
    offset?: number;
  }): Promise<any[]> {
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
  async countAuditLogs(userId?: string): Promise<number> {
    return this.prisma.activityLog.count({
      where: userId ? { userId } : undefined,
    });
  }
}
