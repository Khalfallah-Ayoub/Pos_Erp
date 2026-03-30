"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRepository = void 0;
/**
 * Notification Repository
 * تنفيذ عمليات الوصول إلى قاعدة البيانات
 */
class NotificationRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * Create a new notification
     */
    async create(data) {
        const notification = await this.prisma.notification.create({
            data: {
                userId: data.userId,
                type: data.type,
                title: data.title,
                body: data.body,
                data: data.data || undefined,
                isRead: false,
                fcmSent: false,
            },
        });
        return this.mapToInterface(notification);
    }
    /**
     * Find notification by ID
     */
    async findById(id) {
        const notification = await this.prisma.notification.findUnique({
            where: { id },
        });
        return notification ? this.mapToInterface(notification) : null;
    }
    /**
     * Find user notifications with pagination and filtering
     */
    async findByUser(userId, options) {
        const page = options?.page || 1;
        const limit = options?.limit || 20;
        const skip = (page - 1) * limit;
        // Build where clause
        const where = {
            userId,
        };
        if (options?.isRead !== undefined) {
            where.isRead = options.isRead;
        }
        if (options?.type) {
            where.type = options.type;
        }
        if (options?.since) {
            where.createdAt = {
                gte: options.since,
            };
        }
        // Get total count
        const total = await this.prisma.notification.count({ where });
        // Get paginated results
        const notifications = await this.prisma.notification.findMany({
            where,
            orderBy: {
                createdAt: 'desc',
            },
            skip,
            take: limit,
        });
        return {
            notifications: notifications.map(n => this.mapToInterface(n)),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    /**
     * Get unread count for user
     */
    async getUnreadCount(userId) {
        return this.prisma.notification.count({
            where: {
                userId,
                isRead: false,
            },
        });
    }
    /**
     * Get unread count by type
     */
    async getUnreadCountByType(userId, type) {
        return this.prisma.notification.count({
            where: {
                userId,
                type: type,
                isRead: false,
            },
        });
    }
    /**
     * Update notification
     */
    async update(id, data) {
        const notification = await this.prisma.notification.update({
            where: { id },
            data: {
                isRead: data.isRead,
                readAt: data.readAt,
            },
        });
        return this.mapToInterface(notification);
    }
    /**
     * Mark notification as read
     */
    async markAsRead(id) {
        const notification = await this.prisma.notification.update({
            where: { id },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
        return this.mapToInterface(notification);
    }
    /**
     * Mark all notifications as read for user
     */
    async markAllAsRead(userId) {
        await this.prisma.notification.updateMany({
            where: {
                userId,
                isRead: false,
            },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
    }
    /**
     * Delete notification
     */
    async delete(id) {
        await this.prisma.notification.delete({
            where: { id },
        });
    }
    /**
     * Delete all read notifications for user
     */
    async deleteAllReadNotifications(userId) {
        const result = await this.prisma.notification.deleteMany({
            where: {
                userId,
                isRead: true,
            },
        });
        return result.count;
    }
    /**
     * Delete old notifications (older than specified days)
     */
    async deleteOldNotifications(olderThanDays) {
        const date = new Date();
        date.setDate(date.getDate() - olderThanDays);
        const result = await this.prisma.notification.deleteMany({
            where: {
                createdAt: {
                    lt: date,
                },
                isRead: true,
            },
        });
        return result.count;
    }
    /**
     * Get statistics for user notifications
     */
    async getStats(userId) {
        const [totalCount, unreadCount, byTypeResults] = await Promise.all([
            this.prisma.notification.count({
                where: { userId },
            }),
            this.prisma.notification.count({
                where: { userId, isRead: false },
            }),
            this.prisma.notification.groupBy({
                by: ['type'],
                where: { userId },
                _count: true,
            }),
        ]);
        const byType = {};
        byTypeResults.forEach(item => {
            byType[item.type] = item._count;
        });
        return {
            totalCount,
            unreadCount,
            byType,
        };
    }
    /**
     * Helper method to map database notification to interface
     */
    mapToInterface(notification) {
        return {
            id: notification.id,
            userId: notification.userId,
            type: notification.type,
            title: notification.title,
            body: notification.body,
            data: notification.data || undefined,
            isRead: notification.isRead,
            readAt: notification.readAt,
            fcmSent: notification.fcmSent,
            fcmSentAt: notification.fcmSentAt,
            fcmError: notification.fcmError,
            createdAt: notification.createdAt,
        };
    }
}
exports.NotificationRepository = NotificationRepository;
//# sourceMappingURL=NotificationRepository.js.map