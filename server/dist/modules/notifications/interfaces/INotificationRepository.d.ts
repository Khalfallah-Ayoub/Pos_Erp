import { INotification, ICreateNotificationData, IUpdateNotificationData, IQueryNotificationsOptions, INotificationQueryResult } from './INotification';
/**
 * Notification Repository Interface
 * تحديد العقد (contract) لطبقة البيانات
 */
export interface INotificationRepository {
    create(data: ICreateNotificationData): Promise<INotification>;
    findById(id: string): Promise<INotification | null>;
    findByUser(userId: string, options?: IQueryNotificationsOptions): Promise<INotificationQueryResult>;
    getUnreadCount(userId: string): Promise<number>;
    getUnreadCountByType(userId: string, type: string): Promise<number>;
    update(id: string, data: IUpdateNotificationData): Promise<INotification>;
    markAsRead(id: string): Promise<INotification>;
    markAllAsRead(userId: string): Promise<void>;
    delete(id: string): Promise<void>;
    deleteAllReadNotifications(userId: string): Promise<number>;
    deleteOldNotifications(olderThanDays: number): Promise<number>;
    getStats(userId: string): Promise<{
        totalCount: number;
        unreadCount: number;
        byType: Record<string, number>;
    }>;
}
//# sourceMappingURL=INotificationRepository.d.ts.map