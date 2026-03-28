import {
  INotificationQueue,
  ICreateQueueItemData,
  IUpdateQueueItemData,
  IQueueStats,
} from './INotificationQueue';

/**
 * Notification Queue Repository Interface
 * للتعامل مع قائمة الإشعارات المعلقة
 */
export interface INotificationQueueRepository {
  // Create
  create(data: ICreateQueueItemData): Promise<INotificationQueue>;

  // Read
  findById(id: string): Promise<INotificationQueue | null>;
  findPending(limit?: number): Promise<INotificationQueue[]>;
  findReadyForRetry(limit?: number): Promise<INotificationQueue[]>;
  findByUserId(userId: string, limit?: number): Promise<INotificationQueue[]>;
  findByStatus(status: string, limit?: number): Promise<INotificationQueue[]>;

  // Update
  update(id: string, data: IUpdateQueueItemData): Promise<INotificationQueue>;
  markAsSent(id: string): Promise<INotificationQueue>;
  markAsFailed(id: string, error: string): Promise<INotificationQueue>;
  incrementAttempts(id: string): Promise<INotificationQueue>;
  setNextRetry(id: string, nextRetryAt: Date): Promise<INotificationQueue>;

  // Delete
  delete(id: string): Promise<void>;
  deleteAbandoned(olderThanHours?: number): Promise<number>;

  // Statistics
  getStats(): Promise<IQueueStats>;
  getPendingCount(): Promise<number>;
  getFailedCount(): Promise<number>;
}
