import { INotification, ICreateNotificationData, IQueryNotificationsOptions, INotificationQueryResult } from './INotification';

/**
 * Notification Service Interface
 * تحديد العقد (contract) لطبقة الخدمات
 */
export interface INotificationService {
  // Create & Send
  create(data: ICreateNotificationData): Promise<INotification>;
  createAndSend(data: ICreateNotificationData): Promise<INotification>;

  // Read
  getUserNotifications(userId: string, options?: IQueryNotificationsOptions): Promise<INotificationQueryResult>;
  getNotificationById(id: string): Promise<INotification | null>;
  getUnreadCount(userId: string): Promise<number>;

  // Update
  markAsRead(id: string): Promise<INotification>;
  markAllAsRead(userId: string): Promise<void>;

  // Delete
  deleteNotification(id: string): Promise<void>;
  deleteAllRead(userId: string): Promise<number>;

  // Statistics
  getStats(userId: string): Promise<{
    totalCount: number;
    unreadCount: number;
    byType: Record<string, number>;
  }>;
}
