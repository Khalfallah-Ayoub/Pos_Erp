import { PrismaClient } from '@prisma/client';
import {
  INotificationQueueRepository,
  INotificationQueue,
  ICreateQueueItemData,
  IUpdateQueueItemData,
  IQueueStats,
} from '../interfaces';

/**
 * Notification Queue Repository
 * تنفيذ عمليات الوصول إلى قاعدة بيانات صف الانتظار
 */
export class NotificationQueueRepository implements INotificationQueueRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Create queue item
   */
  async create(data: ICreateQueueItemData): Promise<INotificationQueue> {
    const queueItem = await this.prisma.notificationQueue.create({
      data: {
        userId: data.userId,
        notificationId: data.notificationId || null,
        type: data.type,
        title: data.title,
        body: data.body,
        data: data.data || undefined,
        status: 'PENDING',
        attempts: 0,
        maxAttempts: data.maxAttempts || 5,
        nextRetryAt: new Date(),
      },
    });

    return this.mapToInterface(queueItem);
  }

  /**
   * Find queue item by ID
   */
  async findById(id: string): Promise<INotificationQueue | null> {
    const queueItem = await this.prisma.notificationQueue.findUnique({
      where: { id },
    });

    return queueItem ? this.mapToInterface(queueItem) : null;
  }

  /**
   * Find pending items (not sent yet)
   */
  async findPending(limit: number = 100): Promise<INotificationQueue[]> {
    const items = await this.prisma.notificationQueue.findMany({
      where: {
        status: 'PENDING',
      },
      take: limit,
      orderBy: {
        createdAt: 'asc',
      },
    });

    return items.map(item => this.mapToInterface(item));
  }

  /**
   * Find items ready for retry (past their retry time)
   */
  async findReadyForRetry(limit: number = 100): Promise<INotificationQueue[]> {
    const now = new Date();
    const items = await this.prisma.notificationQueue.findMany({
      where: {
        status: 'FAILED',
        nextRetryAt: {
          lte: now,
        },
        attempts: {
          lt: 5, // max attempts
        },
      },
      take: limit,
      orderBy: {
        nextRetryAt: 'asc',
      },
    });

    return items.map(item => this.mapToInterface(item));
  }

  /**
   * Find items by user ID
   */
  async findByUserId(userId: string, limit: number = 50): Promise<INotificationQueue[]> {
    const items = await this.prisma.notificationQueue.findMany({
      where: { userId },
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return items.map(item => this.mapToInterface(item));
  }

  /**
   * Find items by status
   */
  async findByStatus(status: string, limit: number = 100): Promise<INotificationQueue[]> {
    const items = await this.prisma.notificationQueue.findMany({
      where: { status: status as any },
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return items.map(item => this.mapToInterface(item));
  }

  /**
   * Update queue item
   */
  async update(id: string, data: IUpdateQueueItemData): Promise<INotificationQueue> {
    const queueItem = await this.prisma.notificationQueue.update({
      where: { id },
      data: {
        status: data.status as any,
        fcmError: data.fcmError,
        attempts: data.attempts,
        lastAttemptAt: data.lastAttemptAt,
        nextRetryAt: data.nextRetryAt,
      },
    });

    return this.mapToInterface(queueItem);
  }

  /**
   * Mark as sent
   */
  async markAsSent(id: string): Promise<INotificationQueue> {
    const queueItem = await this.prisma.notificationQueue.update({
      where: { id },
      data: {
        status: 'SENT',
        lastAttemptAt: new Date(),
      },
    });

    return this.mapToInterface(queueItem);
  }

  /**
   * Mark as failed
   */
  async markAsFailed(id: string, error: string): Promise<INotificationQueue> {
    const queueItem = await this.prisma.notificationQueue.update({
      where: { id },
      data: {
        status: 'FAILED',
        fcmError: error,
        lastAttemptAt: new Date(),
      },
    });

    return this.mapToInterface(queueItem);
  }

  /**
   * Increment attempts
   */
  async incrementAttempts(id: string): Promise<INotificationQueue> {
    const item = await this.prisma.notificationQueue.findUnique({ where: { id } });
    if (!item) throw new Error('Queue item not found');

    const newAttempts = item.attempts + 1;
    const queueItem = await this.prisma.notificationQueue.update({
      where: { id },
      data: {
        attempts: newAttempts,
        status: newAttempts >= item.maxAttempts ? 'ABANDONED' : 'FAILED',
      },
    });

    return this.mapToInterface(queueItem);
  }

  /**
   * Set next retry time
   */
  async setNextRetry(id: string, nextRetryAt: Date): Promise<INotificationQueue> {
    const queueItem = await this.prisma.notificationQueue.update({
      where: { id },
      data: {
        nextRetryAt,
      },
    });

    return this.mapToInterface(queueItem);
  }

  /**
   * Delete queue item
   */
  async delete(id: string): Promise<void> {
    await this.prisma.notificationQueue.delete({
      where: { id },
    });
  }

  /**
   * Delete abandoned items
   */
  async deleteAbandoned(olderThanHours: number = 24): Promise<number> {
    const date = new Date();
    date.setHours(date.getHours() - olderThanHours);

    const result = await this.prisma.notificationQueue.deleteMany({
      where: {
        status: 'ABANDONED',
        createdAt: {
          lt: date,
        },
      },
    });

    return result.count;
  }

  /**
   * Get statistics
   */
  async getStats(): Promise<IQueueStats> {
    const [totalPending, totalFailed, totalSent, totalAbandoned] = await Promise.all([
      this.prisma.notificationQueue.count({
        where: { status: 'PENDING' },
      }),
      this.prisma.notificationQueue.count({
        where: { status: 'FAILED' },
      }),
      this.prisma.notificationQueue.count({
        where: { status: 'SENT' },
      }),
      this.prisma.notificationQueue.count({
        where: { status: 'ABANDONED' },
      }),
    ]);

    // Get pending by user
    const pendingByUserResults = await this.prisma.notificationQueue.groupBy({
      by: ['userId'],
      where: { status: 'PENDING' },
      _count: true,
    });

    const pendingByUser: Record<string, number> = {};
    pendingByUserResults.forEach(item => {
      pendingByUser[item.userId] = item._count;
    });

    // Get oldest pending
    const oldestPending = await this.prisma.notificationQueue.findFirst({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
    });

    const oldestPendingAge = oldestPending
      ? Math.floor((Date.now() - oldestPending.createdAt.getTime()) / 1000)
      : 0;

    return {
      totalPending,
      totalFailed,
      totalSent,
      totalAbandoned,
      pendingByUser,
      oldestPendingAge,
    };
  }

  /**
   * Get pending count
   */
  async getPendingCount(): Promise<number> {
    return this.prisma.notificationQueue.count({
      where: { status: 'PENDING' },
    });
  }

  /**
   * Get failed count
   */
  async getFailedCount(): Promise<number> {
    return this.prisma.notificationQueue.count({
      where: { status: 'FAILED' },
    });
  }

  /**
   * Helper method to map to interface
   */
  private mapToInterface(queueItem: any): INotificationQueue {
    return {
      id: queueItem.id,
      userId: queueItem.userId,
      notificationId: queueItem.notificationId,
      type: queueItem.type,
      title: queueItem.title,
      body: queueItem.body,
      data: queueItem.data || undefined,
      status: queueItem.status,
      fcmError: queueItem.fcmError,
      attempts: queueItem.attempts,
      lastAttemptAt: queueItem.lastAttemptAt,
      nextRetryAt: queueItem.nextRetryAt,
      maxAttempts: queueItem.maxAttempts,
      createdAt: queueItem.createdAt,
      updatedAt: queueItem.updatedAt,
    };
  }
}
