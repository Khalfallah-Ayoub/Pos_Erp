import { INotificationQueue, IQueueStats, INotificationQueueRepository } from '../interfaces';
/**
 * Notification Queue Service
 * معالجة الإشعارات المعلقة والعمل على إعادة إرسالها
 *
 * المسؤوليات:
 * - معالجة الإشعارات المعلقة
 * - إعادة محاولة الإشعارات الفاشلة
 * - حساب التأخير الأسي (Exponential Backoff)
 * - تنظيف الإشعارات المهجورة
 *
 * استراتيجية الإعادة:
 * - المحاولة 1: 1 دقيقة
 * - المحاولة 2: 2 دقيقة
 * - المحاولة 3: 4 دقائق
 * - المحاولة 4: 8 دقائق
 * - المحاولة 5: 16 دقيقة
 * ثم هجر بعد 5 محاولات
 */
export declare class NotificationQueueService {
    private readonly queueRepository;
    private readonly firebaseService;
    constructor(queueRepository: INotificationQueueRepository);
    /**
     * معالجة الإشعارات المعلقة
     * Process pending notifications
     */
    processQueue(): Promise<{
        processed: number;
        failed: number;
    }>;
    /**
     * إعادة محاولة الإشعارات الفاشلة التي يجب إعادة محاولتها
     * Retry failed notifications that are ready for retry
     */
    retryFailedNotifications(): Promise<{
        retried: number;
    }>;
    /**
     * إعادة إشعار معين للإعادة المجددة
     * Prepare a notification for retry with exponential backoff
     */
    private prepareForRetry;
    /**
     * تنظيف الإشعارات المهجورة القديمة
     * Clean up abandoned notifications older than threshold
     */
    cleanupAbandoned(olderThanHours?: number): Promise<{
        deleted: number;
    }>;
    /**
     * حساب التأخير الأسي
     * Calculate exponential backoff delay
     *
     * الصيغة: 2^(attempts-1) * 60 ثانية
     * مثال:
     * - محاولة 1: 2^0 * 60 = 60 ثانية = 1 دقيقة
     * - محاولة 2: 2^1 * 60 = 120 ثانية = 2 دقيقة
     * - محاولة 3: 2^2 * 60 = 240 ثانية = 4 دقائق
     * - محاولة 4: 2^3 * 60 = 480 ثانية = 8 دقائق
     * - محاولة 5: 2^4 * 60 = 960 ثانية = 16 دقيقة
     */
    calculateExponentialBackoff(attempt: number): number;
    /**
     * الحصول على إحصائيات الطابور
     * Get queue statistics
     */
    getQueueStats(): Promise<IQueueStats>;
    /**
     * Send notification via Firebase Cloud Messaging
     * Phase 4: Real Firebase integration (replaces simulateSend)
     */
    private simulateSend;
    /**
     * الحصول على عدد الإشعارات المعلقة
     * Get pending notifications count
     */
    getPendingCount(): Promise<number>;
    /**
     * الحصول على عدد الإشعارات الفاشلة
     * Get failed notifications count
     */
    getFailedCount(): Promise<number>;
    /**
     * الحصول على عدد الإشعارات المرسلة
     * Get sent notifications count
     */
    getSentCount(): Promise<number>;
    /**
     * الحصول على عدد الإشعارات المهجورة
     * Get abandoned notifications count
     */
    getAbandonedCount(): Promise<number>;
    /**
     * التحقق من إمكانية إعادة محاولة إشعار معين
     * Check if notification can be retried
     */
    canRetry(item: INotificationQueue): boolean;
    /**
     * الحصول على حالة صحة الطابور الكاملة
     * Get overall queue health status
     */
    getQueueHealth(): Promise<{
        isHealthy: boolean;
        pendingCount: number;
        failedCount: number;
        sentCount: number;
        abandonedCount: number;
        oldestPendingAge: number;
        healthPercentage: number;
    }>;
    /**
     * حساب وقت الإعادة التالي لإشعار معين
     * Calculate next retry time for notification
     */
    getNextRetryTime(attempt: number): Date;
    /**
     * تنسيق معلومات الإشعار للـ logging
     * Format notification info for logging
     */
    formatNotificationForLog(item: INotificationQueue): string;
    /**
     * التحقق من هل الإشعار قديم جداً
     * Check if notification is too old for processing
     */
    isNotificationTooOld(item: INotificationQueue, maxAgeHours?: number): boolean;
}
//# sourceMappingURL=NotificationQueueService.d.ts.map