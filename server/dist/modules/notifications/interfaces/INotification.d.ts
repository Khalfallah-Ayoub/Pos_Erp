/**
 * Notification Entity Interface
 * تمثيل الإشعار في النظام
 */
export interface INotification {
    id: string;
    userId: string;
    type: string;
    title: string;
    body: string;
    data?: Record<string, any>;
    isRead: boolean;
    readAt?: Date | null;
    fcmSent: boolean;
    fcmSentAt?: Date | null;
    fcmError?: string | null;
    createdAt: Date;
}
/**
 * Create Notification DTO
 */
export interface ICreateNotificationData {
    userId: string;
    type: string;
    title: string;
    body: string;
    data?: Record<string, any>;
}
/**
 * Update Notification DTO
 */
export interface IUpdateNotificationData {
    isRead?: boolean;
    readAt?: Date;
}
/**
 * Query Notifications Options
 */
export interface IQueryNotificationsOptions {
    page?: number;
    limit?: number;
    isRead?: boolean;
    type?: string;
    since?: Date;
}
/**
 * Notification Query Result
 */
export interface INotificationQueryResult {
    notifications: INotification[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
//# sourceMappingURL=INotification.d.ts.map