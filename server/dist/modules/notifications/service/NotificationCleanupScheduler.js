"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationCleanupScheduler = void 0;
/**
 * Notification Cleanup Scheduler
 * جدولة تنظيف الإشعارات المهجورة والقديمة
 *
 * المسؤوليات:
 * - تشغيل مهمة التنظيف كل 1 ساعة
 * - حذف الإشعارات المهجورة القديمة
 * - تحرير مساحة قاعدة البيانات
 * - تسجيل النتائج
 *
 * التوقيت:
 * - يعمل كل 1 ساعة (3,600,000 ملي ثانية)
 * - يحذف الإشعارات المهجورة أقدم من 24 ساعة
 */
class NotificationCleanupScheduler {
    queueService;
    intervalId = null;
    isRunning = false;
    olderThanHours = 24; // احذف الإشعارات التي مضى عليها أكثر من 24 ساعة
    constructor(queueService) {
        this.queueService = queueService;
    }
    /**
     * بدء مهمة التنظيف
     * Start the cleanup scheduler
     */
    startCleanupJob() {
        // تجنب بدء متعدد
        if (this.isRunning) {
            console.log('[NotificationCleanupScheduler] Cleanup job already running');
            return;
        }
        this.isRunning = true;
        console.log(`[NotificationCleanupScheduler] Starting cleanup job (every 1 hour, remove older than ${this.olderThanHours}h)`);
        // قم بالتنظيف الأول بعد 5 دقائق
        setTimeout(() => {
            this.executeCleanup();
        }, 5 * 60 * 1000);
        // ثم كرر كل ساعة
        this.intervalId = setInterval(() => {
            this.executeCleanup();
        }, 60 * 60 * 1000); // كل 3600 ثانية
    }
    /**
     * إيقاف مهمة التنظيف
     * Stop the cleanup scheduler
     */
    stopCleanupJob() {
        if (!this.isRunning) {
            console.log('[NotificationCleanupScheduler] Cleanup job is not running');
            return;
        }
        console.log('[NotificationCleanupScheduler] Stopping cleanup job');
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
    }
    /**
     * تنفيذ مهمة التنظيف مرة واحدة
     * Execute cleanup once
     */
    async executeCleanup() {
        try {
            console.log(`[NotificationCleanupScheduler] Executing cleanup at ${new Date().toISOString()}`);
            const result = await this.queueService.cleanupAbandoned(this.olderThanHours);
            console.log(`[NotificationCleanupScheduler] Cleanup completed - deleted: ${result.deleted} old abandoned notifications`);
        }
        catch (error) {
            console.error('[NotificationCleanupScheduler] Error during cleanup:', error);
        }
    }
    /**
     * التحقق من حالة الجدولة
     * Check if scheduler is running
     */
    isSchedulerRunning() {
        return this.isRunning;
    }
    /**
     * الحصول على الإعدادات الحالية
     * Get current configuration
     */
    getConfiguration() {
        return {
            interval: '1 hour (3600000ms)',
            olderThanHours: this.olderThanHours,
        };
    }
}
exports.NotificationCleanupScheduler = NotificationCleanupScheduler;
//# sourceMappingURL=NotificationCleanupScheduler.js.map