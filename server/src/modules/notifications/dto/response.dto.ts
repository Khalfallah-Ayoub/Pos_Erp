import { INotification, INotificationQueue } from '../interfaces';

/**
 * Notification Response DTO
 * لتحويل الكائن من قاعدة البيانات إلى استجابة JSON
 */
export class NotificationResponseDto {
  constructor(
    readonly id: string,
    readonly userId: string,
    readonly type: string,
    readonly title: string,
    readonly body: string,
    readonly data?: Record<string, any>,
    readonly isRead: boolean = false,
    readonly readAt?: Date | null,
    readonly fcmSent: boolean = false,
    readonly fcmSentAt?: Date | null,
    readonly fcmError?: string | null,
    readonly createdAt?: Date
  ) {}

  static fromEntity(notification: INotification): NotificationResponseDto {
    return new NotificationResponseDto(
      notification.id,
      notification.userId,
      notification.type,
      notification.title,
      notification.body,
      notification.data,
      notification.isRead,
      notification.readAt,
      notification.fcmSent,
      notification.fcmSentAt,
      notification.fcmError,
      notification.createdAt
    );
  }

  static fromEntities(notifications: INotification[]): NotificationResponseDto[] {
    return notifications.map(n => NotificationResponseDto.fromEntity(n));
  }
}

/**
 * Notification Queue Response DTO
 */
export class NotificationQueueResponseDto {
  constructor(
    readonly id: string,
    readonly userId: string,
    readonly notificationId?: string | null,
    readonly type?: string,
    readonly title?: string,
    readonly body?: string,
    readonly data?: Record<string, any>,
    readonly status: string = 'PENDING',
    readonly attempts: number = 0,
    readonly nextRetryAt?: Date,
    readonly fcmError?: string | null,
    readonly createdAt?: Date,
    readonly updatedAt?: Date
  ) {}

  static fromEntity(queue: INotificationQueue): NotificationQueueResponseDto {
    return new NotificationQueueResponseDto(
      queue.id,
      queue.userId,
      queue.notificationId,
      queue.type,
      queue.title,
      queue.body,
      queue.data,
      queue.status,
      queue.attempts,
      queue.nextRetryAt,
      queue.fcmError,
      queue.createdAt,
      queue.updatedAt
    );
  }

  static fromEntities(queues: INotificationQueue[]): NotificationQueueResponseDto[] {
    return queues.map(q => NotificationQueueResponseDto.fromEntity(q));
  }
}

/**
 * Notifications List Response
 */
export class NotificationsListResponseDto {
  constructor(
    readonly data: NotificationResponseDto[],
    readonly pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    },
    readonly unreadCount: number
  ) {}
}

/**
 * Queue Stats Response
 */
export class QueueStatsResponseDto {
  constructor(
    readonly totalPending: number,
    readonly totalFailed: number,
    readonly totalSent: number,
    readonly totalAbandoned: number,
    readonly pendingByUser: Record<string, number>,
    readonly oldestPendingAge: number
  ) {}
}
