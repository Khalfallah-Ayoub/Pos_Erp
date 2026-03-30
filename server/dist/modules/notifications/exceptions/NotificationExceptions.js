"use strict";
/**
 * Custom Exceptions for Notifications Module
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationQueueError = exports.FirebaseServiceError = exports.QueueItemNotFoundError = exports.UserNotFoundError = exports.InvalidNotificationDataError = exports.NotificationNotFoundError = void 0;
class NotificationNotFoundError extends Error {
    constructor(notificationId) {
        super(`الإشعار برقم ${notificationId} غير موجود`);
        this.name = 'NotificationNotFoundError';
    }
}
exports.NotificationNotFoundError = NotificationNotFoundError;
class InvalidNotificationDataError extends Error {
    constructor(message = 'بيانات الإشعار غير صحيحة') {
        super(message);
        this.name = 'InvalidNotificationDataError';
    }
}
exports.InvalidNotificationDataError = InvalidNotificationDataError;
class UserNotFoundError extends Error {
    constructor(userId) {
        super(`المستخدم برقم ${userId} غير موجود`);
        this.name = 'UserNotFoundError';
    }
}
exports.UserNotFoundError = UserNotFoundError;
class QueueItemNotFoundError extends Error {
    constructor(queueId) {
        super(`عنصر الصف برقم ${queueId} غير موجود`);
        this.name = 'QueueItemNotFoundError';
    }
}
exports.QueueItemNotFoundError = QueueItemNotFoundError;
class FirebaseServiceError extends Error {
    constructor(message = 'خطأ في خدمة Firebase') {
        super(message);
        this.name = 'FirebaseServiceError';
    }
}
exports.FirebaseServiceError = FirebaseServiceError;
class NotificationQueueError extends Error {
    constructor(message = 'خطأ في صف الإشعارات') {
        super(message);
        this.name = 'NotificationQueueError';
    }
}
exports.NotificationQueueError = NotificationQueueError;
//# sourceMappingURL=NotificationExceptions.js.map