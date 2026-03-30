import { Request, Response, NextFunction } from 'express';
import { INotificationService } from '../interfaces';
/**
 * Notification Controller
 * معالجة طلبات HTTP الخاصة بالإشعارات
 */
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: INotificationService);
    /**
     * POST /api/notifications
     * إنشاء إشعار جديد بدون إرسال فوري
     * Create new notification
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/notifications/send
     * إنشاء إشعار مع محاولة الإرسال الفوري
     * Create and send notification
     */
    createAndSend: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications
     * جلب جميع إشعارات المستخدم مع الترقيم
     * Get all user notifications with pagination
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/:id
     * جلب إشعار واحد حسب المعرف
     * Get notification by ID
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/:id/details
     * جلب تفاصيل الإشعار مع معلومات إضافية
     * Get notification with details
     */
    getDetails: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/notifications/:id/read
     * تحديد إشعار واحد كمقروء
     * Mark notification as read
     */
    markAsRead: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/notifications/read-all
     * تحديد جميع إشعارات المستخدم كمقروءة
     * Mark all user notifications as read
     */
    markAllAsRead: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/notifications/:id
     * حذف إشعار واحد
     * Delete notification
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/notifications
     * حذف جميع الإشعارات المقروءة للمستخدم
     * Delete all read notifications
     */
    deleteAllRead: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/unread/count
     * جلب عدد الإشعارات غير المقروءة
     * Get unread count
     */
    getUnreadCount: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/search
     * بحث عن الإشعارات حسب نطاق زمني
     * Search notifications by date range
     */
    getByDateRange: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/by-type/:type
     * جلب الإشعارات حسب النوع
     * Get notifications by type
     */
    getByType: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/stats
     * جلب إحصائيات الإشعارات
     * Get notification statistics
     */
    getStats: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/oldest-unread
     * جلب أقدم إشعار غير مقروء
     * Get oldest unread notification
     */
    getOldestUnread: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/notifications/average-read-time
     * جلب متوسط وقت القراءة
     * Get average read time
     */
    getAverageReadTime: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * معالجة الأخطاء
     * Error handler
     */
    private handleError;
}
//# sourceMappingURL=NotificationController.d.ts.map