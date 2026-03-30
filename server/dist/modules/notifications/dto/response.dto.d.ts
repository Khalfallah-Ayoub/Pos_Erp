import { INotification, INotificationQueue } from '../interfaces';
/**
 * Notification Response DTO
 * لتحويل الكائن من قاعدة البيانات إلى استجابة JSON
 */
export declare class NotificationResponseDto {
    readonly id: string;
    readonly userId: string;
    readonly type: string;
    readonly title: string;
    readonly body: string;
    readonly data?: Record<string, any> | undefined;
    readonly isRead: boolean;
    readonly readAt?: (Date | null) | undefined;
    readonly fcmSent: boolean;
    readonly fcmSentAt?: (Date | null) | undefined;
    readonly fcmError?: string | null | undefined;
    readonly createdAt?: Date | undefined;
    constructor(id: string, userId: string, type: string, title: string, body: string, data?: Record<string, any> | undefined, isRead?: boolean, readAt?: (Date | null) | undefined, fcmSent?: boolean, fcmSentAt?: (Date | null) | undefined, fcmError?: string | null | undefined, createdAt?: Date | undefined);
    static fromEntity(notification: INotification): NotificationResponseDto;
    static fromEntities(notifications: INotification[]): NotificationResponseDto[];
}
/**
 * Notification Queue Response DTO
 */
export declare class NotificationQueueResponseDto {
    readonly id: string;
    readonly userId: string;
    readonly notificationId?: string | null | undefined;
    readonly type?: string | undefined;
    readonly title?: string | undefined;
    readonly body?: string | undefined;
    readonly data?: Record<string, any> | undefined;
    readonly status: string;
    readonly attempts: number;
    readonly nextRetryAt?: Date | undefined;
    readonly fcmError?: string | null | undefined;
    readonly createdAt?: Date | undefined;
    readonly updatedAt?: Date | undefined;
    constructor(id: string, userId: string, notificationId?: string | null | undefined, type?: string | undefined, title?: string | undefined, body?: string | undefined, data?: Record<string, any> | undefined, status?: string, attempts?: number, nextRetryAt?: Date | undefined, fcmError?: string | null | undefined, createdAt?: Date | undefined, updatedAt?: Date | undefined);
    static fromEntity(queue: INotificationQueue): NotificationQueueResponseDto;
    static fromEntities(queues: INotificationQueue[]): NotificationQueueResponseDto[];
}
/**
 * Notifications List Response
 */
export declare class NotificationsListResponseDto {
    readonly data: NotificationResponseDto[];
    readonly pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    readonly unreadCount: number;
    constructor(data: NotificationResponseDto[], pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    }, unreadCount: number);
}
/**
 * Queue Stats Response
 */
export declare class QueueStatsResponseDto {
    readonly totalPending: number;
    readonly totalFailed: number;
    readonly totalSent: number;
    readonly totalAbandoned: number;
    readonly pendingByUser: Record<string, number>;
    readonly oldestPendingAge: number;
    constructor(totalPending: number, totalFailed: number, totalSent: number, totalAbandoned: number, pendingByUser: Record<string, number>, oldestPendingAge: number);
}
//# sourceMappingURL=response.dto.d.ts.map