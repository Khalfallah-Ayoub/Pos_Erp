import { INotificationQueue, ICreateQueueItemData, IUpdateQueueItemData, IQueueStats } from './INotificationQueue';
/**
 * Notification Queue Repository Interface
 * للتعامل مع قائمة الإشعارات المعلقة
 */
export interface INotificationQueueRepository {
    create(data: ICreateQueueItemData): Promise<INotificationQueue>;
    findById(id: string): Promise<INotificationQueue | null>;
    findPending(limit?: number): Promise<INotificationQueue[]>;
    findReadyForRetry(limit?: number): Promise<INotificationQueue[]>;
    findByUserId(userId: string, limit?: number): Promise<INotificationQueue[]>;
    findByStatus(status: string, limit?: number): Promise<INotificationQueue[]>;
    update(id: string, data: IUpdateQueueItemData): Promise<INotificationQueue>;
    markAsSent(id: string): Promise<INotificationQueue>;
    markAsFailed(id: string, error: string): Promise<INotificationQueue>;
    incrementAttempts(id: string): Promise<INotificationQueue>;
    setNextRetry(id: string, nextRetryAt: Date): Promise<INotificationQueue>;
    delete(id: string): Promise<void>;
    deleteAbandoned(olderThanHours?: number): Promise<number>;
    getStats(): Promise<IQueueStats>;
    getPendingCount(): Promise<number>;
    getFailedCount(): Promise<number>;
}
//# sourceMappingURL=INotificationQueueRepository.d.ts.map