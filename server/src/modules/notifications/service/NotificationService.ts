import {
  INotification,
  ICreateNotificationData,
  IQueryNotificationsOptions,
  INotificationQueryResult,
  INotificationRepository,
  INotificationQueueRepository,
} from '../interfaces';
import {
  NotificationNotFoundError,
  InvalidNotificationDataError,
  UserNotFoundError,
} from '../exceptions';
import { createNotificationSchema } from '../dto';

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
export class NotificationService {
  constructor(
    private readonly notificationRepository: INotificationRepository,
    private readonly queueRepository: INotificationQueueRepository,
  ) {}

  /**
   * إنشاء إشعار جديد بدون محاولة الإرسال الفوري
   * Create a notification without immediate send attempt
   */
  async create(data: ICreateNotificationData): Promise<INotification> {
    // تحقق من صحة البيانات
    const validation = createNotificationSchema.safeParse(data);
    if (!validation.success) {
      throw new InvalidNotificationDataError('Invalid notification data');
    }

    const validatedData = validation.data;

    try {
      // إنشاء الإشعار في قاعدة البيانات
      const notification = await this.notificationRepository.create(validatedData);
      return notification;
    } catch (error) {
      throw new InvalidNotificationDataError(`Failed to create notification: ${error}`);
    }
  }

  /**
   * إنشاء إشعار مع محاولة إرسالها فوراً والاحتفاظ بها في الطابور للإعادة
   * Create and send notification, with queue for offline support
   */
  async createAndSend(data: ICreateNotificationData): Promise<INotification> {
    // تحقق من صحة البيانات
    const validation = createNotificationSchema.safeParse(data);
    if (!validation.success) {
      throw new InvalidNotificationDataError('Invalid notification data');
    }

    const validatedData = validation.data;

    try {
      // إنشاء الإشعار في قاعدة البيانات
      const notification = await this.notificationRepository.create(validatedData);

      // أضفه إلى طابور المعالجة للإرسال
      await this.queueRepository.create({
        userId: validatedData.userId,
        notificationId: notification.id,
        type: validatedData.type,
        title: validatedData.title,
        body: validatedData.body,
        data: validatedData.data,
        maxAttempts: 5,
      });

      return notification;
    } catch (error) {
      throw new InvalidNotificationDataError(`Failed to create and send notification: ${error}`);
    }
  }

  /**
   * الحصول على جميع إشعارات المستخدم مع الترقيم والفرز
   * Get user notifications with pagination and filtering
   */
  async getUserNotifications(
    userId: string,
    options?: IQueryNotificationsOptions,
  ): Promise<INotificationQueryResult> {
    try {
      // الخيارات الافتراضية
      const queryOptions: IQueryNotificationsOptions = {
        page: options?.page || 1,
        limit: Math.min(options?.limit || 20, 100), // الحد الأقصى 100
        isRead: options?.isRead,
        type: options?.type,
        since: options?.since,
      };

      // احصل على الإشعارات من قاعدة البيانات
      const result = await this.notificationRepository.findByUser(userId, queryOptions);
      return result;
    } catch (error) {
      throw new Error(`Failed to get user notifications: ${error}`);
    }
  }

  /**
   * الحصول على إشعار واحد حسب المعرف
   * Get notification by ID
   */
  async getNotificationById(id: string): Promise<INotification | null> {
    try {
      const notification = await this.notificationRepository.findById(id);

      if (!notification) {
        return null;
      }

      return notification;
    } catch (error) {
      throw new Error(`Failed to get notification: ${error}`);
    }
  }

  /**
   * الحصول على عدد الإشعارات غير المقروءة للمستخدم
   * Get unread count for user
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const count = await this.notificationRepository.getUnreadCount(userId);
      return count;
    } catch (error) {
      throw new Error(`Failed to get unread count: ${error}`);
    }
  }

  /**
   * تحديد إشعار واحد كمقروء
   * Mark notification as read
   */
  async markAsRead(id: string): Promise<INotification> {
    try {
      // تحقق من عدم وجود الإشعار
      const notification = await this.notificationRepository.findById(id);
      if (!notification) {
        throw new NotificationNotFoundError(`Notification not found: ${id}`);
      }

      // حدثه كمقروء
      const updated = await this.notificationRepository.markAsRead(id);
      return updated;
    } catch (error) {
      if (error instanceof NotificationNotFoundError) {
        throw error;
      }
      throw new Error(`Failed to mark notification as read: ${error}`);
    }
  }

  /**
   * تحديد جميع إشعارات المستخدم كمقروءة
   * Mark all user notifications as read
   */
  async markAllAsRead(userId: string): Promise<void> {
    try {
      await this.notificationRepository.markAllAsRead(userId);
    } catch (error) {
      throw new Error(`Failed to mark all notifications as read: ${error}`);
    }
  }

  /**
   * حذف إشعار واحد (حذف فعلي)
   * Delete notification
   */
  async deleteNotification(id: string): Promise<void> {
    try {
      // تحقق من وجود الإشعار
      const notification = await this.notificationRepository.findById(id);
      if (!notification) {
        throw new NotificationNotFoundError(`Notification not found: ${id}`);
      }

      // احذفه
      await this.notificationRepository.delete(id);
    } catch (error) {
      if (error instanceof NotificationNotFoundError) {
        throw error;
      }
      throw new Error(`Failed to delete notification: ${error}`);
    }
  }

  /**
   * حذف جميع الإشعارات المقروءة للمستخدم
   * Delete all read notifications
   */
  async deleteAllRead(userId: string): Promise<number> {
    try {
      const deletedCount = await this.notificationRepository.deleteAllReadNotifications(userId);
      return deletedCount;
    } catch (error) {
      throw new Error(`Failed to delete read notifications: ${error}`);
    }
  }

  /**
   * الحصول على إحصائيات الإشعارات للمستخدم
   * Get notification statistics
   */
  async getStats(userId: string): Promise<{
    totalCount: number;
    unreadCount: number;
    byType: Record<string, number>;
  }> {
    try {
      const stats = await this.notificationRepository.getStats(userId);
      return stats;
    } catch (error) {
      throw new Error(`Failed to get notification statistics: ${error}`);
    }
  }

  /**
   * التحقق من هل الإشعار مقروء أم لا
   * Check if notification is read
   */
  isNotificationRead(notification: INotification): boolean {
    return notification.isRead;
  }

  /**
   * التحقق من هل الإشعار تم إرساله عبر FCM
   * Check if notification was sent via FCM
   */
  isNotificationFcmSent(notification: INotification): boolean {
    return notification.fcmSent;
  }

  /**
   * الحصول على نسبة الإشعارات المقروءة للمستخدم
   * Get read percentage for user notifications
   */
  async getReadPercentage(userId: string): Promise<number> {
    try {
      const stats = await this.notificationRepository.getStats(userId);
      if (stats.totalCount === 0) {
        return 0;
      }
      const readCount = stats.totalCount - stats.unreadCount;
      return Math.round((readCount / stats.totalCount) * 100);
    } catch (error) {
      throw new Error(`Failed to get read percentage: ${error}`);
    }
  }

  /**
   * الحصول على أقدم إشعار غير مقروء للمستخدم
   * Get oldest unread notification
   */
  async getOldestUnread(userId: string): Promise<INotification | null> {
    try {
      const result = await this.notificationRepository.findByUser(userId, {
        page: 1,
        limit: 1,
        isRead: false,
      });
      return result.notifications.length > 0 ? result.notifications[0] : null;
    } catch (error) {
      throw new Error(`Failed to get oldest unread: ${error}`);
    }
  }

  /**
   * تجميع الإشعارات حسب النوع
   * Group notifications by type
   */
  async groupByType(userId: string): Promise<Map<string, INotification[]>> {
    try {
      const result = await this.notificationRepository.findByUser(userId, {
        page: 1,
        limit: 1000, // جلب آخر 1000 إشعار
      });

      const grouped = new Map<string, INotification[]>();
      for (const notification of result.notifications) {
        if (!grouped.has(notification.type)) {
          grouped.set(notification.type, []);
        }
        grouped.get(notification.type)?.push(notification);
      }

      return grouped;
    } catch (error) {
      throw new Error(`Failed to group notifications: ${error}`);
    }
  }

  /**
   * تصفية الإشعارات حسب نطاق زمني
   * Filter notifications by date range
   */
  async getNotificationsByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<INotification[]> {
    try {
      const allNotifications: INotification[] = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const result = await this.notificationRepository.findByUser(userId, {
          page,
          limit: 100,
        });

        for (const notification of result.notifications) {
          const notifDate = new Date(notification.createdAt);
          if (notifDate >= startDate && notifDate <= endDate) {
            allNotifications.push(notification);
          }
        }

        if (allNotifications.length >= result.total || page >= result.totalPages) {
          hasMore = false;
        }
        page++;
      }

      return allNotifications;
    } catch (error) {
      throw new Error(`Failed to get notifications by date range: ${error}`);
    }
  }

  /**
   * حساب متوسط وقت القراءة للإشعارات
   * Calculate average read time for notifications (in milliseconds)
   */
  async getAverageReadTime(userId: string): Promise<number> {
    try {
      const result = await this.notificationRepository.findByUser(userId, {
        page: 1,
        limit: 100,
        isRead: true,
      });

      if (result.notifications.length === 0) {
        return 0;
      }

      let totalReadTime = 0;
      for (const notification of result.notifications) {
        if (notification.readAt && notification.createdAt) {
          const createdTime = new Date(notification.createdAt).getTime();
          const readTime = new Date(notification.readAt).getTime();
          totalReadTime += readTime - createdTime;
        }
      }

      return Math.round(totalReadTime / result.notifications.length);
    } catch (error) {
      throw new Error(`Failed to get average read time: ${error}`);
    }
  }

  /**
   * فحص صحة الإشعار
   * Validate notification health
   */
  validateNotificationHealth(notification: INotification): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (!notification.id) {
      issues.push('Missing notification ID');
    }

    if (!notification.userId) {
      issues.push('Missing user ID');
    }

    if (!notification.title || notification.title.trim().length === 0) {
      issues.push('Empty title');
    }

    if (!notification.body || notification.body.trim().length === 0) {
      issues.push('Empty body');
    }

    if (!notification.type) {
      issues.push('Missing notification type');
    }

    return {
      isValid: issues.length === 0,
      issues,
    };
  }

  /**
   * حذف الإشعارات القديمة (أقدم من X أيام)
   * Delete old notifications older than X days
   */
  async deleteOldNotifications(olderThanDays: number): Promise<number> {
    try {
      const deletedCount = await this.notificationRepository.deleteOldNotifications(olderThanDays);
      return deletedCount;
    } catch (error) {
      throw new Error(`Failed to delete old notifications: ${error}`);
    }
  }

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
  } {
    return {
      id: notification.id,
      title: notification.title,
      body: notification.body,
      type: notification.type,
      isRead: notification.isRead,
      readAt: notification.readAt ? new Date(notification.readAt).toISOString() : null,
      createdAt: new Date(notification.createdAt).toISOString(),
    };
  }
}
