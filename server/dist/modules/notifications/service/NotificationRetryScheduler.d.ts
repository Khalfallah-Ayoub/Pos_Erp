import { NotificationQueueService } from './NotificationQueueService';
/**
 * Notification Retry Scheduler
 * جدولة إعادة محاولة الإشعارات الفاشلة
 *
 * المسؤوليات:
 * - تشغيل مهمة الإعادة كل 1 دقيقة
 * - معالجة الإشعارات الجاهزة للإعادة
 * - تسجيل النتائج والأخطاء
 *
 * التوقيت:
 * - يعمل كل 1 دقيقة (60,000 ملي ثانية)
 * - يعالج حتى 50 إشعار في كل دورة
 *
 * Flow:
 * 1. Start job with startRetryJob()
 * 2. Execute retry every 1 minute
 * 3. Get notifications ready for retry from QueueService
 * 4. Update retry statistics
 * 5. Stop with stopRetryJob()
 *
 * Used In: Background tasks, Health check monitoring
 */
export declare class NotificationRetryScheduler {
    private readonly queueService;
    private intervalId;
    private isRunning;
    constructor(queueService: NotificationQueueService);
    /**
     * بدء مهمة الإعادة
     * Start the retry scheduler
     */
    startRetryJob(): void;
    /**
     * إيقاف مهمة الإعادة
     * Stop the retry scheduler
     */
    stopRetryJob(): void;
    /**
     * تنفيذ مهمة الإعادة مرة واحدة
     * Execute retry once
     */
    private executeRetry;
    /**
     * التحقق من حالة الجدولة
     * Check if scheduler is running
     */
    isSchedulerRunning(): boolean;
}
//# sourceMappingURL=NotificationRetryScheduler.d.ts.map