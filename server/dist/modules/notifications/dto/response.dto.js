"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueStatsResponseDto = exports.NotificationsListResponseDto = exports.NotificationQueueResponseDto = exports.NotificationResponseDto = void 0;
/**
 * Notification Response DTO
 * لتحويل الكائن من قاعدة البيانات إلى استجابة JSON
 */
class NotificationResponseDto {
    id;
    userId;
    type;
    title;
    body;
    data;
    isRead;
    readAt;
    fcmSent;
    fcmSentAt;
    fcmError;
    createdAt;
    constructor(id, userId, type, title, body, data, isRead = false, readAt, fcmSent = false, fcmSentAt, fcmError, createdAt) {
        this.id = id;
        this.userId = userId;
        this.type = type;
        this.title = title;
        this.body = body;
        this.data = data;
        this.isRead = isRead;
        this.readAt = readAt;
        this.fcmSent = fcmSent;
        this.fcmSentAt = fcmSentAt;
        this.fcmError = fcmError;
        this.createdAt = createdAt;
    }
    static fromEntity(notification) {
        return new NotificationResponseDto(notification.id, notification.userId, notification.type, notification.title, notification.body, notification.data, notification.isRead, notification.readAt, notification.fcmSent, notification.fcmSentAt, notification.fcmError, notification.createdAt);
    }
    static fromEntities(notifications) {
        return notifications.map(n => NotificationResponseDto.fromEntity(n));
    }
}
exports.NotificationResponseDto = NotificationResponseDto;
/**
 * Notification Queue Response DTO
 */
class NotificationQueueResponseDto {
    id;
    userId;
    notificationId;
    type;
    title;
    body;
    data;
    status;
    attempts;
    nextRetryAt;
    fcmError;
    createdAt;
    updatedAt;
    constructor(id, userId, notificationId, type, title, body, data, status = 'PENDING', attempts = 0, nextRetryAt, fcmError, createdAt, updatedAt) {
        this.id = id;
        this.userId = userId;
        this.notificationId = notificationId;
        this.type = type;
        this.title = title;
        this.body = body;
        this.data = data;
        this.status = status;
        this.attempts = attempts;
        this.nextRetryAt = nextRetryAt;
        this.fcmError = fcmError;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
    static fromEntity(queue) {
        return new NotificationQueueResponseDto(queue.id, queue.userId, queue.notificationId, queue.type, queue.title, queue.body, queue.data, queue.status, queue.attempts, queue.nextRetryAt, queue.fcmError, queue.createdAt, queue.updatedAt);
    }
    static fromEntities(queues) {
        return queues.map(q => NotificationQueueResponseDto.fromEntity(q));
    }
}
exports.NotificationQueueResponseDto = NotificationQueueResponseDto;
/**
 * Notifications List Response
 */
class NotificationsListResponseDto {
    data;
    pagination;
    unreadCount;
    constructor(data, pagination, unreadCount) {
        this.data = data;
        this.pagination = pagination;
        this.unreadCount = unreadCount;
    }
}
exports.NotificationsListResponseDto = NotificationsListResponseDto;
/**
 * Queue Stats Response
 */
class QueueStatsResponseDto {
    totalPending;
    totalFailed;
    totalSent;
    totalAbandoned;
    pendingByUser;
    oldestPendingAge;
    constructor(totalPending, totalFailed, totalSent, totalAbandoned, pendingByUser, oldestPendingAge) {
        this.totalPending = totalPending;
        this.totalFailed = totalFailed;
        this.totalSent = totalSent;
        this.totalAbandoned = totalAbandoned;
        this.pendingByUser = pendingByUser;
        this.oldestPendingAge = oldestPendingAge;
    }
}
exports.QueueStatsResponseDto = QueueStatsResponseDto;
//# sourceMappingURL=response.dto.js.map