import { PrismaClient } from '@prisma/client';
import { INotificationRepository, INotification, ICreateNotificationData, IUpdateNotificationData, IQueryNotificationsOptions, INotificationQueryResult } from '../interfaces';
/**
 * Notification Repository
 * تنفيذ عمليات الوصول إلى قاعدة البيانات
 */
export declare class NotificationRepository implements INotificationRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Create a new notification
     */
    create(data: ICreateNotificationData): Promise<INotification>;
    /**
     * Find notification by ID
     */
    findById(id: string): Promise<INotification | null>;
    /**
     * Find user notifications with pagination and filtering
     */
    findByUser(userId: string, options?: IQueryNotificationsOptions): Promise<INotificationQueryResult>;
    /**
     * Get unread count for user
     */
    getUnreadCount(userId: string): Promise<number>;
    /**
     * Get unread count by type
     */
    getUnreadCountByType(userId: string, type: string): Promise<number>;
    /**
     * Update notification
     */
    update(id: string, data: IUpdateNotificationData): Promise<INotification>;
    /**
     * Mark notification as read
     */
    markAsRead(id: string): Promise<INotification>;
    /**
     * Mark all notifications as read for user
     */
    markAllAsRead(userId: string): Promise<void>;
    /**
     * Delete notification
     */
    delete(id: string): Promise<void>;
    /**
     * Delete all read notifications for user
     */
    deleteAllReadNotifications(userId: string): Promise<number>;
    /**
     * Delete old notifications (older than specified days)
     */
    deleteOldNotifications(olderThanDays: number): Promise<number>;
    /**
     * Get statistics for user notifications
     */
    getStats(userId: string): Promise<{
        totalCount: number;
        unreadCount: number;
        byType: Record<string, number>;
    }>;
    /**
     * Helper method to map database notification to interface
     */
    private mapToInterface;
}
//# sourceMappingURL=NotificationRepository.d.ts.map