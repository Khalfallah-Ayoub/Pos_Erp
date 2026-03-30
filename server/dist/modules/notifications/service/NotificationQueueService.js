"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationQueueService = void 0;
const exceptions_1 = require("../exceptions");
const FirebaseService_1 = require("./FirebaseService");
const database_1 = require("../../../config/database");
const logger_1 = require("../../../config/logger");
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
class NotificationQueueService {
    queueRepository;
    firebaseService;
    constructor(queueRepository) {
        this.queueRepository = queueRepository;
        this.firebaseService = new FirebaseService_1.FirebaseService();
    }
    /**
     * معالجة الإشعارات المعلقة
     * Process pending notifications
     */
    async processQueue() {
        try {
            // احصل على جميع الإشعارات المعلقة
            const pending = await this.queueRepository.findPending(100); // معالجة حتى 100 في كل مرة
            let processed = 0;
            let failed = 0;
            // معالجة كل إشعار
            for (const item of pending) {
                try {
                    // في المستقبل، هنا سيتم استدعاء Firebase Admin SDK
                    // For now: محاكاة الإرسال
                    const sent = await this.simulateSend(item);
                    if (sent) {
                        // وضع علامة على أنه تم إرساله
                        await this.queueRepository.markAsSent(item.id);
                        processed++;
                    }
                    else {
                        // إذا فشل، حاول الإعادة
                        await this.prepareForRetry(item.id);
                        failed++;
                    }
                }
                catch (error) {
                    // إذا حدث خطأ، أضفه إلى الإعادة
                    await this.queueRepository.markAsFailed(item.id, `Error: ${error}`);
                    failed++;
                }
            }
            return { processed, failed };
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to process queue: ${error}`);
        }
    }
    /**
     * إعادة محاولة الإشعارات الفاشلة التي يجب إعادة محاولتها
     * Retry failed notifications that are ready for retry
     */
    async retryFailedNotifications() {
        try {
            // احصل على الإشعارات الجاهزة للإعادة
            const readyForRetry = await this.queueRepository.findReadyForRetry(50);
            let retried = 0;
            for (const item of readyForRetry) {
                try {
                    // حاول الإرسال مجدداً
                    const sent = await this.simulateSend(item);
                    if (sent) {
                        // وضع علامة على أنه تم إرساله
                        await this.queueRepository.markAsSent(item.id);
                        retried++;
                    }
                    else {
                        // إذا فشل، حضره للإعادة التالية
                        await this.prepareForRetry(item.id);
                    }
                }
                catch (error) {
                    // إذا تجاوزنا الحد الأقصى للمحاولات، ضعه في ABANDONED
                    if (item.attempts >= item.maxAttempts) {
                        await this.queueRepository.markAsFailed(item.id, `Max attempts reached: ${error}`);
                    }
                    else {
                        await this.prepareForRetry(item.id);
                    }
                }
            }
            return { retried };
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to retry notifications: ${error}`);
        }
    }
    /**
     * إعادة إشعار معين للإعادة المجددة
     * Prepare a notification for retry with exponential backoff
     */
    async prepareForRetry(itemId) {
        try {
            // احصل على العنصر الحالي
            const item = await this.queueRepository.findById(itemId);
            if (!item) {
                throw new exceptions_1.NotificationQueueError(`Queue item not found: ${itemId}`);
            }
            // تحقق من عدم تجاوز الحد الأقصى للمحاولات
            if (item.attempts >= item.maxAttempts) {
                // ضعه في ABANDONED
                await this.queueRepository.markAsFailed(item.id, 'Max attempts reached');
                return;
            }
            // زيادة عدد المحاولات
            const newAttempts = item.attempts + 1;
            await this.queueRepository.incrementAttempts(itemId);
            // حساب التأخير الأسي
            const delaySeconds = this.calculateExponentialBackoff(newAttempts);
            const nextRetryAt = new Date(Date.now() + delaySeconds * 1000);
            // حدّث وقت الإعادة التالية
            await this.queueRepository.setNextRetry(itemId, nextRetryAt);
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to prepare for retry: ${error}`);
        }
    }
    /**
     * تنظيف الإشعارات المهجورة القديمة
     * Clean up abandoned notifications older than threshold
     */
    async cleanupAbandoned(olderThanHours = 24) {
        try {
            const deleted = await this.queueRepository.deleteAbandoned(olderThanHours);
            return { deleted };
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to cleanup abandoned notifications: ${error}`);
        }
    }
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
    calculateExponentialBackoff(attempt) {
        // تأكد من أن المحاولة صحيحة
        const validAttempt = Math.max(1, attempt);
        // الحد الأقصى للتأخير: 1000 دقيقة (~16.7 ساعة)
        const maxDelay = 1000 * 60;
        // حساب التأخير
        const delay = Math.pow(2, validAttempt - 1) * 60;
        // تطبيق الحد الأقصى
        return Math.min(delay, maxDelay);
    }
    /**
     * الحصول على إحصائيات الطابور
     * Get queue statistics
     */
    async getQueueStats() {
        try {
            const stats = await this.queueRepository.getStats();
            return stats;
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to get queue statistics: ${error}`);
        }
    }
    /**
     * Send notification via Firebase Cloud Messaging
     * Phase 4: Real Firebase integration (replaces simulateSend)
     */
    async simulateSend(item) {
        try {
            logger_1.logger.info(`Sending notification ${item.id} via Firebase...`);
            // Get user's active devices with FCM tokens
            const devices = await database_1.prisma.device.findMany({
                where: {
                    fcmToken: { not: null },
                    isOnline: true,
                },
            });
            if (devices.length === 0) {
                logger_1.logger.warn(`No active devices found for notification ${item.id} - will retry later`);
                return false;
            }
            // Extract and validate FCM tokens
            const fcmTokens = devices
                .map((d) => d.fcmToken)
                .filter((t) => t !== null);
            if (fcmTokens.length === 0) {
                logger_1.logger.warn(`No valid FCM tokens found for notification ${item.id}`);
                return false;
            }
            // Send via Firebase
            const response = await this.firebaseService.sendMulticast(fcmTokens, {
                title: item.title,
                body: item.body,
                data: item.data || {},
            });
            logger_1.logger.info(`Firebase multicast result for ${item.id}: ${response.successCount}/${fcmTokens.length} success, ` +
                `${response.failureCount} failed`);
            // Update notification with FCM status
            if (item.notificationId) {
                try {
                    await database_1.prisma.notification.update({
                        where: { id: item.notificationId },
                        data: {
                            fcmSent: response.successCount > 0,
                            fcmSentAt: new Date(),
                            fcmError: response.failureCount > 0 ? `Failed: ${response.failureCount} devices` : null,
                        },
                    });
                }
                catch (updateError) {
                    logger_1.logger.warn(`Failed to update notification status for ${item.notificationId}: ${updateError}`);
                }
            }
            // Determine success: at least one device received the notification
            const success = response.successCount > 0;
            if (success) {
                logger_1.logger.info(`✅ Notification ${item.id} sent successfully to ${response.successCount} device(s)`);
            }
            else {
                logger_1.logger.error(`❌ Notification ${item.id} failed to send to all devices`);
            }
            return success;
        }
        catch (error) {
            const firebaseError = error instanceof Error ? error.message : String(error);
            logger_1.logger.error(`Firebase send error for notification ${item.id}: ${firebaseError}`);
            // Determine if error is retryable
            const shouldRetry = this.firebaseService.shouldRetry(error);
            if (!shouldRetry) {
                // Permanent error - mark as abandoned
                logger_1.logger.warn(`Non-retryable Firebase error for ${item.id}, will mark as abandoned: ${firebaseError}`);
                try {
                    await this.queueRepository.markAsFailed(item.id, `Permanent error: ${firebaseError}`);
                }
                catch (updateError) {
                    logger_1.logger.error(`Failed to mark notification as failed: ${updateError}`);
                }
            }
            return false;
        }
    }
    /**
     * الحصول على عدد الإشعارات المعلقة
     * Get pending notifications count
     */
    async getPendingCount() {
        try {
            const stats = await this.getQueueStats();
            return stats.totalPending;
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to get pending count: ${error}`);
        }
    }
    /**
     * الحصول على عدد الإشعارات الفاشلة
     * Get failed notifications count
     */
    async getFailedCount() {
        try {
            const stats = await this.getQueueStats();
            return stats.totalFailed;
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to get failed count: ${error}`);
        }
    }
    /**
     * الحصول على عدد الإشعارات المرسلة
     * Get sent notifications count
     */
    async getSentCount() {
        try {
            const stats = await this.getQueueStats();
            return stats.totalSent;
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to get sent count: ${error}`);
        }
    }
    /**
     * الحصول على عدد الإشعارات المهجورة
     * Get abandoned notifications count
     */
    async getAbandonedCount() {
        try {
            const stats = await this.getQueueStats();
            return stats.totalAbandoned;
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to get abandoned count: ${error}`);
        }
    }
    /**
     * التحقق من إمكانية إعادة محاولة إشعار معين
     * Check if notification can be retried
     */
    canRetry(item) {
        if (!item) {
            return false;
        }
        // يمكن الإعادة إذا لم نتجاوز الحد الأقصى للمحاولات
        return item.attempts < item.maxAttempts;
    }
    /**
     * الحصول على حالة صحة الطابور الكاملة
     * Get overall queue health status
     */
    async getQueueHealth() {
        try {
            const stats = await this.getQueueStats();
            // حساب نسبة الصحة
            const totalItems = stats.totalPending + stats.totalFailed + stats.totalSent + stats.totalAbandoned;
            const healthPercentage = totalItems > 0 ? ((stats.totalSent / totalItems) * 100).toFixed(2) : 100;
            // الطابور صحي إذا كانت نسبة النجاح > 80%
            const isHealthy = parseFloat(healthPercentage.toString()) >= 80;
            return {
                isHealthy,
                pendingCount: stats.totalPending,
                failedCount: stats.totalFailed,
                sentCount: stats.totalSent,
                abandonedCount: stats.totalAbandoned,
                oldestPendingAge: stats.oldestPendingAge,
                healthPercentage: parseFloat(healthPercentage.toString()),
            };
        }
        catch (error) {
            throw new exceptions_1.NotificationQueueError(`Failed to get queue health: ${error}`);
        }
    }
    /**
     * حساب وقت الإعادة التالي لإشعار معين
     * Calculate next retry time for notification
     */
    getNextRetryTime(attempt) {
        const delaySeconds = this.calculateExponentialBackoff(attempt);
        return new Date(Date.now() + delaySeconds * 1000);
    }
    /**
     * تنسيق معلومات الإشعار للـ logging
     * Format notification info for logging
     */
    formatNotificationForLog(item) {
        return `[${item.id}] Type: ${item.type}, Attempt: ${item.attempts}/${item.maxAttempts}, Status: ${item.status}`;
    }
    /**
     * التحقق من هل الإشعار قديم جداً
     * Check if notification is too old for processing
     */
    isNotificationTooOld(item, maxAgeHours = 48) {
        const createdTime = new Date(item.createdAt).getTime();
        const currentTime = Date.now();
        const ageHours = (currentTime - createdTime) / (1000 * 60 * 60);
        return ageHours > maxAgeHours;
    }
}
exports.NotificationQueueService = NotificationQueueService;
//# sourceMappingURL=NotificationQueueService.js.map