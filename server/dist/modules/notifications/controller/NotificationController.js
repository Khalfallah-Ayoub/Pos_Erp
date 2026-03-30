"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const dto_1 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
const dto_2 = require("../../../shared/dto");
const constants_1 = require("../../../config/constants");
const exceptions_1 = require("../exceptions");
const exceptions_2 = require("../../../shared/exceptions");
/**
 * Notification Controller
 * معالجة طلبات HTTP الخاصة بالإشعارات
 */
class NotificationController {
    notificationService;
    constructor(notificationService) {
        this.notificationService = notificationService;
    }
    // ============================================================================
    // CRUD ENDPOINTS
    // ============================================================================
    /**
     * POST /api/notifications
     * إنشاء إشعار جديد بدون إرسال فوري
     * Create new notification
     */
    create = async (req, res, next) => {
        try {
            // تحقق من البيانات
            const validation = dto_1.createNotificationSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_2.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // إنشاء الإشعار
            const notification = await this.notificationService.create(validation.data);
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntity(notification);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response, 'تم إنشاء الإشعار بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/notifications/send
     * إنشاء إشعار مع محاولة الإرسال الفوري
     * Create and send notification
     */
    createAndSend = async (req, res, next) => {
        try {
            // تحقق من البيانات
            const validation = dto_1.createNotificationSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_2.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // إنشاء وإرسال الإشعار
            const notification = await this.notificationService.createAndSend(validation.data);
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntity(notification);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response, 'تم إنشاء وإرسال الإشعار بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/notifications
     * جلب جميع إشعارات المستخدم مع الترقيم
     * Get all user notifications with pagination
     */
    getAll = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // تحقق من query parameters
            const validation = dto_1.notificationQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_2.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // جلب الإشعارات
            const queryData = {
                ...validation.data,
                since: validation.data.since ? new Date(validation.data.since) : undefined,
            };
            const result = await this.notificationService.getUserNotifications(userId, queryData);
            // جلب عدد غير المقروءة
            const unreadCount = result.notifications.filter(n => !n.isRead).length;
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntities(result.notifications);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: result.totalPages,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/notifications/:id
     * جلب إشعار واحد حسب المعرف
     * Get notification by ID
     */
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            // جلب الإشعار
            const notification = await this.notificationService.getNotificationById(id);
            if (!notification) {
                throw new exceptions_2.NotFoundException('الإشعار غير موجود');
            }
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntity(notification);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/notifications/:id/details
     * جلب تفاصيل الإشعار مع معلومات إضافية
     * Get notification with details
     */
    getDetails = async (req, res, next) => {
        try {
            const { id } = req.params;
            // جلب الإشعار
            const notification = await this.notificationService.getNotificationById(id);
            if (!notification) {
                throw new exceptions_2.NotFoundException('الإشعار غير موجود');
            }
            // تحقق من الصحة
            const health = this.notificationService.validateNotificationHealth(notification);
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntity(notification);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success({
                ...response,
                health,
                formatted: this.notificationService.formatNotificationForDisplay(notification),
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    // ============================================================================
    // MARK ENDPOINTS
    // ============================================================================
    /**
     * PUT /api/notifications/:id/read
     * تحديد إشعار واحد كمقروء
     * Mark notification as read
     */
    markAsRead = async (req, res, next) => {
        try {
            const { id } = req.params;
            // تحديث الإشعار
            const notification = await this.notificationService.markAsRead(id);
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntity(notification);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, 'تم وضع علامة على الإشعار كمقروء'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * PUT /api/notifications/read-all
     * تحديد جميع إشعارات المستخدم كمقروءة
     * Mark all user notifications as read
     */
    markAllAsRead = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // تحديث الإشعارات
            await this.notificationService.markAllAsRead(userId);
            // الاستجابة
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(null, 'تم وضع علامة على جميع الإشعارات كمقروءة'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    // ============================================================================
    // DELETE ENDPOINTS
    // ============================================================================
    /**
     * DELETE /api/notifications/:id
     * حذف إشعار واحد
     * Delete notification
     */
    delete = async (req, res, next) => {
        try {
            const { id } = req.params;
            // حذف الإشعار
            await this.notificationService.deleteNotification(id);
            // الاستجابة
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(null, 'تم حذف الإشعار بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * DELETE /api/notifications
     * حذف جميع الإشعارات المقروءة للمستخدم
     * Delete all read notifications
     */
    deleteAllRead = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // حذف الإشعارات
            const deletedCount = await this.notificationService.deleteAllRead(userId);
            // الاستجابة
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success({ deletedCount }, `تم حذف ${deletedCount} إشعار مقروء`));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    // ============================================================================
    // QUERY ENDPOINTS
    // ============================================================================
    /**
     * GET /api/notifications/unread/count
     * جلب عدد الإشعارات غير المقروءة
     * Get unread count
     */
    getUnreadCount = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // جلب العدد
            const count = await this.notificationService.getUnreadCount(userId);
            // الاستجابة
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success({ unreadCount: count }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/notifications/search
     * بحث عن الإشعارات حسب نطاق زمني
     * Search notifications by date range
     */
    getByDateRange = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // تحقق من query parameters
            const validation = dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_2.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // جلب الإشعارات
            const notifications = await this.notificationService.getNotificationsByDateRange(userId, validation.data.startDate, validation.data.endDate);
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntities(notifications);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, `تم جلب ${notifications.length} إشعار`));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/notifications/by-type/:type
     * جلب الإشعارات حسب النوع
     * Get notifications by type
     */
    getByType = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            const { type } = req.params;
            // جلب الإشعارات
            const result = await this.notificationService.getUserNotifications(userId, {
                page: 1,
                limit: 100,
                type,
            });
            // الاستجابة
            const response = response_dto_1.NotificationResponseDto.fromEntities(result.notifications);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, `تم جلب ${result.notifications.length} إشعار من نوع ${type}`));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/notifications/stats
     * جلب إحصائيات الإشعارات
     * Get notification statistics
     */
    getStats = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // جلب الإحصائيات
            const stats = await this.notificationService.getStats(userId);
            // جلب معلومات إضافية
            const readPercentage = await this.notificationService.getReadPercentage(userId);
            // الاستجابة
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success({
                ...stats,
                readPercentage,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    // ============================================================================
    // ANALYSIS ENDPOINTS
    // ============================================================================
    /**
     * GET /api/notifications/oldest-unread
     * جلب أقدم إشعار غير مقروء
     * Get oldest unread notification
     */
    getOldestUnread = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // جلب الإشعار
            const notification = await this.notificationService.getOldestUnread(userId);
            // الاستجابة
            if (!notification) {
                res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(null, 'لا توجد إشعارات غير مقروءة'));
                return;
            }
            const response = response_dto_1.NotificationResponseDto.fromEntity(notification);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/notifications/average-read-time
     * جلب متوسط وقت القراءة
     * Get average read time
     */
    getAverageReadTime = async (req, res, next) => {
        try {
            // احصل على معرف المستخدم من الطلب
            const userId = req.userId;
            if (!userId) {
                throw new exceptions_2.UnprocessableEntityException('المستخدم غير مصرح');
            }
            // جلب متوسط وقت القراءة
            const averageReadTime = await this.notificationService.getAverageReadTime(userId);
            // الاستجابة
            const hours = Math.floor(averageReadTime / (1000 * 60 * 60));
            const minutes = Math.floor((averageReadTime % (1000 * 60 * 60)) / (1000 * 60));
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success({
                averageReadTimeMs: averageReadTime,
                formatted: `${hours}h ${minutes}m`,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    // ============================================================================
    // ERROR HANDLING
    // ============================================================================
    /**
     * معالجة الأخطاء
     * Error handler
     */
    handleError = (error, next) => {
        if (error instanceof exceptions_2.ValidationException) {
            next(error);
        }
        else if (error instanceof exceptions_1.NotificationNotFoundError) {
            next(new exceptions_2.NotFoundException(error.message));
        }
        else if (error instanceof exceptions_1.InvalidNotificationDataError) {
            next(new exceptions_2.UnprocessableEntityException(error.message));
        }
        else if (error instanceof exceptions_2.NotFoundException) {
            next(error);
        }
        else if (error instanceof exceptions_2.UnprocessableEntityException) {
            next(error);
        }
        else {
            next(error);
        }
    };
}
exports.NotificationController = NotificationController;
//# sourceMappingURL=NotificationController.js.map