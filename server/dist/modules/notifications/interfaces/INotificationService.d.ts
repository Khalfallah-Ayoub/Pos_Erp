import { INotification, ICreateNotificationData, IQueryNotificationsOptions, INotificationQueryResult } from './INotification';
/**
 * Notification Service Interface
 * تحديد العقد (contract) لطبقة الخدمات
 */
export interface INotificationService {
    create(data: ICreateNotificationData): Promise<INotification>;
    createAndSend(data: ICreateNotificationData): Promise<INotification>;
    getUserNotifications(userId: string, options?: IQueryNotificationsOptions): Promise<INotificationQueryResult>;
    getNotificationById(id: string): Promise<INotification | null>;
    getUnreadCount(userId: string): Promise<number>;
    markAsRead(id: string): Promise<INotification>;
    markAllAsRead(userId: string): Promise<void>;
    deleteNotification(id: string): Promise<void>;
    deleteAllRead(userId: string): Promise<number>;
    getStats(userId: string): Promise<{
        totalCount: number;
        unreadCount: number;
        byType: Record<string, number>;
    }>;
    isNotificationRead(notification: INotification): boolean;
    isNotificationFcmSent(notification: INotification): boolean;
    getReadPercentage(userId: string): Promise<number>;
    getOldestUnread(userId: string): Promise<INotification | null>;
    groupByType(userId: string): Promise<Map<string, INotification[]>>;
    getNotificationsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<INotification[]>;
    getAverageReadTime(userId: string): Promise<number>;
    validateNotificationHealth(notification: INotification): {
        isValid: boolean;
        issues: string[];
    };
    deleteOldNotifications(olderThanDays: number): Promise<number>;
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
//# sourceMappingURL=INotificationService.d.ts.map