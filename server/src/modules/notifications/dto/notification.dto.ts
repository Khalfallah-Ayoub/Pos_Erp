import { z } from 'zod';

/**
 * Create Notification Schema
 * التحقق من صحة بيانات الإشعار عند الإنشاء
 */
export const createNotificationSchema = z.object({
  userId: z.string().uuid('معرف المستخدم غير صحيح'),
  type: z.string().min(1, 'نوع الإشعار مطلوب'),
  title: z.string().min(1, 'العنوان مطلوب').max(200, 'العنوان طويل جداً'),
  body: z.string().min(1, 'محتوى الإشعار مطلوب').max(500, 'محتوى الإشعار طويل جداً'),
  data: z.record(z.any()).optional(),
});

export type CreateNotificationDto = z.infer<typeof createNotificationSchema>;

/**
 * Mark As Read Schema
 */
export const markAsReadSchema = z.object({
  notificationIds: z.array(z.string().uuid()).optional(),
});

export type MarkAsReadDto = z.infer<typeof markAsReadSchema>;

/**
 * Query Notifications Schema
 */
export const queryNotificationsSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  isRead: z.boolean().optional(),
  type: z.string().optional(),
  since: z.string().datetime().optional(),
});

export type QueryNotificationsDto = z.infer<typeof queryNotificationsSchema>;

/**
 * Delete Notification Schema
 */
export const deleteNotificationSchema = z.object({
  id: z.string().uuid('معرف الإشعار غير صحيح'),
});

export type DeleteNotificationDto = z.infer<typeof deleteNotificationSchema>;

/**
 * Update Notification Schema
 */
export const updateNotificationSchema = z.object({
  userId: z.string().uuid('معرف المستخدم غير صحيح').optional(),
  type: z.string().min(1, 'نوع الإشعار مطلوب').optional(),
  title: z.string().min(1, 'العنوان مطلوب').max(200, 'العنوان طويل جداً').optional(),
  body: z.string().min(1, 'محتوى الإشعار مطلوب').max(500, 'محتوى الإشعار طويل جداً').optional(),
  data: z.record(z.any()).optional(),
});

export type UpdateNotificationDto = z.infer<typeof updateNotificationSchema>;

/**
 * Notification Query Schema
 * للاستعلام عن الإشعارات مع الترقيم والفرز
 */
export const notificationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  isRead: z.coerce.boolean().optional(),
  type: z.string().optional(),
  since: z.string().datetime().optional(),
});

export type NotificationQueryDto = z.infer<typeof notificationQuerySchema>;

/**
 * Date Range Schema
 * للبحث عن الإشعارات حسب نطاق زمني
 */
export const dateRangeSchema = z.object({
  startDate: z.coerce.date({ invalid_type_error: 'تاريخ البداية غير صحيح' }),
  endDate: z.coerce.date({ invalid_type_error: 'تاريخ النهاية غير صحيح' }),
}).refine(data => data.startDate <= data.endDate, {
  message: 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية',
  path: ['endDate'],
});

export type DateRangeDto = z.infer<typeof dateRangeSchema>;
