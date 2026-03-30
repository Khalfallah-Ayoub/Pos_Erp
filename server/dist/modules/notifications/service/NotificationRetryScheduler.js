"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRetryScheduler = void 0;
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
class NotificationRetryScheduler {
    queueService;
    intervalId = null;
    isRunning = false;
    constructor(queueService) {
        this.queueService = queueService;
    }
    /**
     * بدء مهمة الإعادة
     * Start the retry scheduler
     */
    startRetryJob() {
        // تجنب بدء متعدد
        if (this.isRunning) {
            console.log('[NotificationRetryScheduler] Retry job already running');
            return;
        }
        this.isRunning = true;
        console.log('[NotificationRetryScheduler] Starting retry job (every 1 minute)');
        // قم بالمحاولة الأولى فوراً
        this.executeRetry();
        // ثم كرر كل دقيقة
        this.intervalId = setInterval(() => {
            this.executeRetry();
        }, 60 * 1000); // كل 60 ثانية
    }
    /**
     * إيقاف مهمة الإعادة
     * Stop the retry scheduler
     */
    stopRetryJob() {
        if (!this.isRunning) {
            console.log('[NotificationRetryScheduler] Retry job is not running');
            return;
        }
        console.log('[NotificationRetryScheduler] Stopping retry job');
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
    }
    /**
     * تنفيذ مهمة الإعادة مرة واحدة
     * Execute retry once
     */
    async executeRetry() {
        try {
            console.log(`[NotificationRetryScheduler] Executing retry at ${new Date().toISOString()}`);
            const result = await this.queueService.retryFailedNotifications();
            console.log(`[NotificationRetryScheduler] Retry completed - retried: ${result.retried}`);
            // احصل على الإحصائيات
            const stats = await this.queueService.getQueueStats();
            console.log('[NotificationRetryScheduler] Queue stats:', {
                pending: stats.totalPending,
                failed: stats.totalFailed,
                sent: stats.totalSent,
                abandoned: stats.totalAbandoned,
            });
        }
        catch (error) {
            console.error('[NotificationRetryScheduler] Error during retry:', error);
        }
    }
    /**
     * التحقق من حالة الجدولة
     * Check if scheduler is running
     */
    isSchedulerRunning() {
        return this.isRunning;
    }
}
exports.NotificationRetryScheduler = NotificationRetryScheduler;
//# sourceMappingURL=NotificationRetryScheduler.js.map