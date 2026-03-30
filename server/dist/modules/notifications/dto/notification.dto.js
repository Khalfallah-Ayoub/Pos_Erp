"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dateRangeSchema = exports.notificationQuerySchema = exports.updateNotificationSchema = exports.deleteNotificationSchema = exports.queryNotificationsSchema = exports.markAsReadSchema = exports.createNotificationSchema = void 0;
const zod_1 = require("zod");
/**
 * Create Notification Schema
 * التحقق من صحة بيانات الإشعار عند الإنشاء
 */
exports.createNotificationSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid('معرف المستخدم غير صحيح'),
    type: zod_1.z.string().min(1, 'نوع الإشعار مطلوب'),
    title: zod_1.z.string().min(1, 'العنوان مطلوب').max(200, 'العنوان طويل جداً'),
    body: zod_1.z.string().min(1, 'محتوى الإشعار مطلوب').max(500, 'محتوى الإشعار طويل جداً'),
    data: zod_1.z.record(zod_1.z.any()).optional(),
});
/**
 * Mark As Read Schema
 */
exports.markAsReadSchema = zod_1.z.object({
    notificationIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
});
/**
 * Query Notifications Schema
 */
exports.queryNotificationsSchema = zod_1.z.object({
    page: zod_1.z.number().int().positive().default(1),
    limit: zod_1.z.number().int().positive().max(100).default(20),
    isRead: zod_1.z.boolean().optional(),
    type: zod_1.z.string().optional(),
    since: zod_1.z.string().datetime().optional(),
});
/**
 * Delete Notification Schema
 */
exports.deleteNotificationSchema = zod_1.z.object({
    id: zod_1.z.string().uuid('معرف الإشعار غير صحيح'),
});
/**
 * Update Notification Schema
 */
exports.updateNotificationSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid('معرف المستخدم غير صحيح').optional(),
    type: zod_1.z.string().min(1, 'نوع الإشعار مطلوب').optional(),
    title: zod_1.z.string().min(1, 'العنوان مطلوب').max(200, 'العنوان طويل جداً').optional(),
    body: zod_1.z.string().min(1, 'محتوى الإشعار مطلوب').max(500, 'محتوى الإشعار طويل جداً').optional(),
    data: zod_1.z.record(zod_1.z.any()).optional(),
});
/**
 * Notification Query Schema
 * للاستعلام عن الإشعارات مع الترقيم والفرز
 */
exports.notificationQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
    isRead: zod_1.z.coerce.boolean().optional(),
    type: zod_1.z.string().optional(),
    since: zod_1.z.string().datetime().optional(),
});
/**
 * Date Range Schema
 * للبحث عن الإشعارات حسب نطاق زمني
 */
exports.dateRangeSchema = zod_1.z.object({
    startDate: zod_1.z.coerce.date({ invalid_type_error: 'تاريخ البداية غير صحيح' }),
    endDate: zod_1.z.coerce.date({ invalid_type_error: 'تاريخ النهاية غير صحيح' }),
}).refine(data => data.startDate <= data.endDate, {
    message: 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية',
    path: ['endDate'],
});
//# sourceMappingURL=notification.dto.js.map