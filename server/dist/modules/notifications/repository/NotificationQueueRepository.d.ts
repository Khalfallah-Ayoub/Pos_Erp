import { PrismaClient } from '@prisma/client';
import { INotificationQueueRepository, INotificationQueue, ICreateQueueItemData, IUpdateQueueItemData, IQueueStats } from '../interfaces';
/**
 * Notification Queue Repository
 * تنفيذ عمليات الوصول إلى قاعدة بيانات صف الانتظار
 */
export declare class NotificationQueueRepository implements INotificationQueueRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Create queue item
     */
    create(data: ICreateQueueItemData): Promise<INotificationQueue>;
    /**
     * Find queue item by ID
     */
    findById(id: string): Promise<INotificationQueue | null>;
    /**
     * Find pending items (not sent yet)
     */
    findPending(limit?: number): Promise<INotificationQueue[]>;
    /**
     * Find items ready for retry (past their retry time)
     */
    findReadyForRetry(limit?: number): Promise<INotificationQueue[]>;
    /**
     * Find items by user ID
     */
    findByUserId(userId: string, limit?: number): Promise<INotificationQueue[]>;
    /**
     * Find items by status
     */
    findByStatus(status: string, limit?: number): Promise<INotificationQueue[]>;
    /**
     * Update queue item
     */
    update(id: string, data: IUpdateQueueItemData): Promise<INotificationQueue>;
    /**
     * Mark as sent
     */
    markAsSent(id: string): Promise<INotificationQueue>;
    /**
     * Mark as failed
     */
    markAsFailed(id: string, error: string): Promise<INotificationQueue>;
    /**
     * Increment attempts
     */
    incrementAttempts(id: string): Promise<INotificationQueue>;
    /**
     * Set next retry time
     */
    setNextRetry(id: string, nextRetryAt: Date): Promise<INotificationQueue>;
    /**
     * Delete queue item
     */
    delete(id: string): Promise<void>;
    /**
     * Delete abandoned items
     */
    deleteAbandoned(olderThanHours?: number): Promise<number>;
    /**
     * Get statistics
     */
    getStats(): Promise<IQueueStats>;
    /**
     * Get pending count
     */
    getPendingCount(): Promise<number>;
    /**
     * Get failed count
     */
    getFailedCount(): Promise<number>;
    /**
     * Helper method to map to interface
     */
    private mapToInterface;
}
//# sourceMappingURL=NotificationQueueRepository.d.ts.map