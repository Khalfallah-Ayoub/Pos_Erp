import { NotificationQueueService } from './NotificationQueueService';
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
export declare class NotificationCleanupScheduler {
    private readonly queueService;
    private intervalId;
    private isRunning;
    private readonly olderThanHours;
    constructor(queueService: NotificationQueueService);
    /**
     * بدء مهمة التنظيف
     * Start the cleanup scheduler
     */
    startCleanupJob(): void;
    /**
     * إيقاف مهمة التنظيف
     * Stop the cleanup scheduler
     */
    stopCleanupJob(): void;
    /**
     * تنفيذ مهمة التنظيف مرة واحدة
     * Execute cleanup once
     */
    private executeCleanup;
    /**
     * التحقق من حالة الجدولة
     * Check if scheduler is running
     */
    isSchedulerRunning(): boolean;
    /**
     * الحصول على الإعدادات الحالية
     * Get current configuration
     */
    getConfiguration(): {
        interval: string;
        olderThanHours: number;
    };
}
//# sourceMappingURL=NotificationCleanupScheduler.d.ts.map