/**
 * Custom Exceptions for Notifications Module
 */

export class NotificationNotFoundError extends Error {
  constructor(notificationId: string) {
    super(`الإشعار برقم ${notificationId} غير موجود`);
    this.name = 'NotificationNotFoundError';
  }
}

export class InvalidNotificationDataError extends Error {
  constructor(message: string = 'بيانات الإشعار غير صحيحة') {
    super(message);
    this.name = 'InvalidNotificationDataError';
  }
}

export class UserNotFoundError extends Error {
  constructor(userId: string) {
    super(`المستخدم برقم ${userId} غير موجود`);
    this.name = 'UserNotFoundError';
  }
}

export class QueueItemNotFoundError extends Error {
  constructor(queueId: string) {
    super(`عنصر الصف برقم ${queueId} غير موجود`);
    this.name = 'QueueItemNotFoundError';
  }
}

export class FirebaseServiceError extends Error {
  constructor(message: string = 'خطأ في خدمة Firebase') {
    super(message);
    this.name = 'FirebaseServiceError';
  }
}

export class NotificationQueueError extends Error {
  constructor(message: string = 'خطأ في صف الإشعارات') {
    super(message);
    this.name = 'NotificationQueueError';
  }
}
