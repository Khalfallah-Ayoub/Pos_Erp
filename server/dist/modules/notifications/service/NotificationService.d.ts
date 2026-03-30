import { INotification, ICreateNotificationData, IQueryNotificationsOptions, INotificationQueryResult, INotificationRepository, INotificationQueueRepository } from '../interfaces';
/**
 * Notification Service
 * منطق الأعمال الرئيسي للإشعارات
 *
 * المسؤوليات:
 * - إنشاء وإرسال الإشعارات
 * - التحقق من بيانات الإشعار
 * - إدارة حالة القراءة
 * - الإحصائيات والتحليلات
 */
export declare class NotificationService {
    private readonly notificationRepository;
    private readonly queueRepository;
    constructor(notificationRepository: INotificationRepository, queueRepository: INotificationQueueRepository);
    /**
     * إنشاء إشعار جديد بدون محاولة الإرسال الفوري
     * Create a notification without immediate send attempt
     */
    create(data: ICreateNotificationData): Promise<INotification>;
    /**
     * إنشاء إشعار مع محاولة إرسالها فوراً والاحتفاظ بها في الطابور للإعادة
     * Create and send notification, with queue for offline support
     */
    createAndSend(data: ICreateNotificationData): Promise<INotification>;
    /**
     * الحصول على جميع إشعارات المستخدم مع الترقيم والفرز
     * Get user notifications with pagination and filtering
     */
    getUserNotifications(userId: string, options?: IQueryNotificationsOptions): Promise<INotificationQueryResult>;
    /**
     * الحصول على إشعار واحد حسب المعرف
     * Get notification by ID
     */
    getNotificationById(id: string): Promise<INotification | null>;
    /**
     * الحصول على عدد الإشعارات غير المقروءة للمستخدم
     * Get unread count for user
     */
    getUnreadCount(userId: string): Promise<number>;
    /**
     * تحديد إشعار واحد كمقروء
     * Mark notification as read
     */
    markAsRead(id: string): Promise<INotification>;
    /**
     * تحديد جميع إشعارات المستخدم كمقروءة
     * Mark all user notifications as read
     */
    markAllAsRead(userId: string): Promise<void>;
    /**
     * حذف إشعار واحد (حذف فعلي)
     * Delete notification
     */
    deleteNotification(id: string): Promise<void>;
    /**
     * حذف جميع الإشعارات المقروءة للمستخدم
     * Delete all read notifications
     */
    deleteAllRead(userId: string): Promise<number>;
    /**
     * الحصول على إحصائيات الإشعارات للمستخدم
     * Get notification statistics
     */
    getStats(userId: string): Promise<{
        totalCount: number;
        unreadCount: number;
        byType: Record<string, number>;
    }>;
    /**
     * التحقق من هل الإشعار مقروء أم لا
     * Check if notification is read
     */
    isNotificationRead(notification: INotification): boolean;
    /**
     * التحقق من هل الإشعار تم إرساله عبر FCM
     * Check if notification was sent via FCM
     */
    isNotificationFcmSent(notification: INotification): boolean;
    /**
     * الحصول على نسبة الإشعارات المقروءة للمستخدم
     * Get read percentage for user notifications
     */
    getReadPercentage(userId: string): Promise<number>;
    /**
     * الحصول على أقدم إشعار غير مقروء للمستخدم
     * Get oldest unread notification
     */
    getOldestUnread(userId: string): Promise<INotification | null>;
    /**
     * تجميع الإشعارات حسب النوع
     * Group notifications by type
     */
    groupByType(userId: string): Promise<Map<string, INotification[]>>;
    /**
     * تصفية الإشعارات حسب نطاق زمني
     * Filter notifications by date range
     */
    getNotificationsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<INotification[]>;
    /**
     * حساب متوسط وقت القراءة للإشعارات
     * Calculate average read time for notifications (in milliseconds)
     */
    getAverageReadTime(userId: string): Promise<number>;
    /**
     * فحص صحة الإشعار
     * Validate notification health
     */
    validateNotificationHealth(notification: INotification): {
        isValid: boolean;
        issues: string[];
    };
    /**
     * حذف الإشعارات القديمة (أقدم من X أيام)
     * Delete old notifications older than X days
     */
    deleteOldNotifications(olderThanDays: number): Promise<number>;
    /**
     * تنسيق معلومات الإشعار للـ display
     * Format notification for display
     */
    formatNotificationForDisplay(notification: INotification): {
        id: string;
        title: string;
        body: string;
        type: string;
        isRead: boolean;
        readAt?: string | null;
        createdAt: string;
    };
}
//# sourceMappingURL=NotificationService.d.ts.map