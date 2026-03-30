import { z } from 'zod';
/**
 * Create Notification Schema
 * التحقق من صحة بيانات الإشعار عند الإنشاء
 */
export declare const createNotificationSchema: z.ZodObject<{
    userId: z.ZodString;
    type: z.ZodString;
    title: z.ZodString;
    body: z.ZodString;
    data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    type: string;
    title: string;
    body: string;
    data?: Record<string, any> | undefined;
}, {
    userId: string;
    type: string;
    title: string;
    body: string;
    data?: Record<string, any> | undefined;
}>;
export type CreateNotificationDto = z.infer<typeof createNotificationSchema>;
/**
 * Mark As Read Schema
 */
export declare const markAsReadSchema: z.ZodObject<{
    notificationIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    notificationIds?: string[] | undefined;
}, {
    notificationIds?: string[] | undefined;
}>;
export type MarkAsReadDto = z.infer<typeof markAsReadSchema>;
/**
 * Query Notifications Schema
 */
export declare const queryNotificationsSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    isRead: z.ZodOptional<z.ZodBoolean>;
    type: z.ZodOptional<z.ZodString>;
    since: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    type?: string | undefined;
    isRead?: boolean | undefined;
    since?: string | undefined;
}, {
    type?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    isRead?: boolean | undefined;
    since?: string | undefined;
}>;
export type QueryNotificationsDto = z.infer<typeof queryNotificationsSchema>;
/**
 * Delete Notification Schema
 */
export declare const deleteNotificationSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export type DeleteNotificationDto = z.infer<typeof deleteNotificationSchema>;
/**
 * Update Notification Schema
 */
export declare const updateNotificationSchema: z.ZodObject<{
    userId: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
    body: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    userId?: string | undefined;
    data?: Record<string, any> | undefined;
    type?: string | undefined;
    title?: string | undefined;
    body?: string | undefined;
}, {
    userId?: string | undefined;
    data?: Record<string, any> | undefined;
    type?: string | undefined;
    title?: string | undefined;
    body?: string | undefined;
}>;
export type UpdateNotificationDto = z.infer<typeof updateNotificationSchema>;
/**
 * Notification Query Schema
 * للاستعلام عن الإشعارات مع الترقيم والفرز
 */
export declare const notificationQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    isRead: z.ZodOptional<z.ZodBoolean>;
    type: z.ZodOptional<z.ZodString>;
    since: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    type?: string | undefined;
    isRead?: boolean | undefined;
    since?: string | undefined;
}, {
    type?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    isRead?: boolean | undefined;
    since?: string | undefined;
}>;
export type NotificationQueryDto = z.infer<typeof notificationQuerySchema>;
/**
 * Date Range Schema
 * للبحث عن الإشعارات حسب نطاق زمني
 */
export declare const dateRangeSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodDate;
    endDate: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: Date;
    endDate: Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: Date;
    endDate: Date;
}>;
export type DateRangeDto = z.infer<typeof dateRangeSchema>;
//# sourceMappingURL=notification.dto.d.ts.map