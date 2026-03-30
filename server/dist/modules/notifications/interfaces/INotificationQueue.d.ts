/**
 * Notification Queue Entity Interface
 * لتخزين الإشعارات المعلقة والتعامل مع انقطاع الإنترنت
 */
export interface INotificationQueue {
    id: string;
    userId: string;
    notificationId?: string | null;
    type: string;
    title: string;
    body: string;
    data?: Record<string, any>;
    status: 'PENDING' | 'SENT' | 'FAILED' | 'ABANDONED';
    fcmError?: string | null;
    attempts: number;
    lastAttemptAt?: Date | null;
    nextRetryAt: Date;
    maxAttempts: number;
    createdAt: Date;
    updatedAt: Date;
}
/**
 * Create Queue Item DTO
 */
export interface ICreateQueueItemData {
    userId: string;
    notificationId?: string;
    type: string;
    title: string;
    body: string;
    data?: Record<string, any>;
    maxAttempts?: number;
}
/**
 * Update Queue Item DTO
 */
export interface IUpdateQueueItemData {
    status?: 'PENDING' | 'SENT' | 'FAILED' | 'ABANDONED';
    fcmError?: string | null;
    attempts?: number;
    lastAttemptAt?: Date;
    nextRetryAt?: Date;
}
/**
 * Queue Statistics
 */
export interface IQueueStats {
    totalPending: number;
    totalFailed: number;
    totalSent: number;
    totalAbandoned: number;
    pendingByUser: Record<string, number>;
    oldestPendingAge: number;
}
//# sourceMappingURL=INotificationQueue.d.ts.map