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
export class NotificationCleanupScheduler {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  private readonly olderThanHours: number = 24; // احذف الإشعارات التي مضى عليها أكثر من 24 ساعة

  constructor(private readonly queueService: NotificationQueueService) {}

  /**
   * بدء مهمة التنظيف
   * Start the cleanup scheduler
   */
  startCleanupJob(): void {
    // تجنب بدء متعدد
    if (this.isRunning) {
      console.log('[NotificationCleanupScheduler] Cleanup job already running');
      return;
    }

    this.isRunning = true;

    console.log(
      `[NotificationCleanupScheduler] Starting cleanup job (every 1 hour, remove older than ${this.olderThanHours}h)`,
    );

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
  stopCleanupJob(): void {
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
  private async executeCleanup(): Promise<void> {
    try {
      console.log(`[NotificationCleanupScheduler] Executing cleanup at ${new Date().toISOString()}`);

      const result = await this.queueService.cleanupAbandoned(this.olderThanHours);

      console.log(
        `[NotificationCleanupScheduler] Cleanup completed - deleted: ${result.deleted} old abandoned notifications`,
      );
    } catch (error) {
      console.error('[NotificationCleanupScheduler] Error during cleanup:', error);
    }
  }

  /**
   * التحقق من حالة الجدولة
   * Check if scheduler is running
   */
  isSchedulerRunning(): boolean {
    return this.isRunning;
  }

  /**
   * الحصول على الإعدادات الحالية
   * Get current configuration
   */
  getConfiguration(): { interval: string; olderThanHours: number } {
    return {
      interval: '1 hour (3600000ms)',
      olderThanHours: this.olderThanHours,
    };
  }
}
