/**
 * Custom Exceptions for Notifications Module
 */
export declare class NotificationNotFoundError extends Error {
    constructor(notificationId: string);
}
export declare class InvalidNotificationDataError extends Error {
    constructor(message?: string);
}
export declare class UserNotFoundError extends Error {
    constructor(userId: string);
}
export declare class QueueItemNotFoundError extends Error {
    constructor(queueId: string);
}
export declare class FirebaseServiceError extends Error {
    constructor(message?: string);
}
export declare class NotificationQueueError extends Error {
    constructor(message?: string);
}
//# sourceMappingURL=NotificationExceptions.d.ts.map