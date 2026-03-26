"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShiftController = void 0;
const constants_1 = require("../../../config/constants");
const ResponseDto_1 = require("../../../shared/dto/ResponseDto");
const exceptions_1 = require("../../../shared/exceptions");
const dto_1 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
/**
 * Shift Controller - HTTP Request Handlers
 */
class ShiftController {
    service;
    reportService;
    constructor(service, reportService) {
        this.service = service;
        this.reportService = reportService;
    }
    /**
     * ① POST /api/shifts - Open new shift
     */
    openShift = async (req, res, next) => {
        try {
            const validation = dto_1.openShiftSchema.safeParse(req.body);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'));
                return;
            }
            const userId = req.user?.userId;
            if (!userId) {
                res.status(constants_1.HTTP_STATUS.UNAUTHORIZED).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'));
                return;
            }
            const shift = await this.service.openShift(validation.data, userId);
            const response = response_dto_1.ShiftResponseDto.fromEntity(shift);
            res.status(constants_1.HTTP_STATUS.CREATED).json(ResponseDto_1.ResponseDto.success(response, 'تم فتح الوردية بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * ② GET /api/shifts/current - Get current active shift
     */
    getCurrentShift = async (req, res, next) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                res.status(constants_1.HTTP_STATUS.UNAUTHORIZED).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'));
                return;
            }
            const shift = await this.service.getCurrentShift(userId);
            if (!shift) {
                res.status(constants_1.HTTP_STATUS.NOT_FOUND).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.NOT_FOUND_ERROR, 'لا يوجد وردية مفتوحة حالياً'));
                return;
            }
            const response = response_dto_1.ShiftResponseDto.currentShift(shift);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * ③ GET /api/shifts/:id - Get shift by ID
     */
    getShiftById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const shift = await this.service.getShiftById(id);
            if (!shift) {
                res.status(constants_1.HTTP_STATUS.NOT_FOUND).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.NOT_FOUND_ERROR, 'الوردية غير موجودة'));
                return;
            }
            const response = response_dto_1.ShiftResponseDto.fromEntity(shift);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * ④ GET /api/shifts - Get all shifts with filters
     */
    getAllShifts = async (req, res, next) => {
        try {
            // Parse and coerce query parameters
            const queryParams = {
                page: req.query.page ? Number(req.query.page) : 1,
                limit: req.query.limit ? Number(req.query.limit) : 10,
                status: req.query.status,
                userId: req.query.userId,
                sortBy: req.query.sortBy || 'openedAt',
                sortOrder: req.query.sortOrder || 'desc',
            };
            const validation = dto_1.queryShiftSchema.safeParse(queryParams);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة'));
                return;
            }
            const result = await this.service.getAllShifts(validation.data);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({
                shifts: response_dto_1.ShiftResponseDto.fromEntities(result.shifts),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total: result.total,
                    totalPages: Math.ceil(result.total / (validation.data.limit || 10)),
                },
            }));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * ⑤ POST /api/shifts/:id/close - Close shift
     */
    closeShift = async (req, res, next) => {
        try {
            const { id } = req.params;
            const userId = req.user?.userId;
            if (!userId) {
                res.status(constants_1.HTTP_STATUS.UNAUTHORIZED).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'));
                return;
            }
            const validation = dto_1.closeShiftSchema.safeParse(req.body);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'));
                return;
            }
            const shift = await this.service.closeShift(id, validation.data, userId);
            const response = response_dto_1.ShiftResponseDto.closedSummary(shift);
            // Populate daily summary (non-blocking)
            if (this.reportService && shift.closedAt) {
                this.reportService.populateDailySummary(shift.closedAt).catch(err => {
                    console.error('Failed to populate daily summary:', err);
                });
            }
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response, 'تم إغلاق الوردية بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * ⑥ POST /api/shifts/:id/reconcile - Reconcile (Admin approval)
     */
    reconcileShift = async (req, res, next) => {
        try {
            const { id } = req.params;
            const userId = req.user?.userId;
            const userRole = req.user?.role;
            if (!userId) {
                res.status(constants_1.HTTP_STATUS.UNAUTHORIZED).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'));
                return;
            }
            // Check permission (Admin only)
            if (userRole !== 'ADMIN') {
                throw new exceptions_1.ForbiddenException('ليس لديك صلاحية لهذه العملية');
            }
            const validation = dto_1.reconcileShiftSchema.safeParse(req.body);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'));
                return;
            }
            const shift = await this.service.reconcileShift(id, validation.data, userId);
            const response = response_dto_1.ShiftResponseDto.fromEntity(shift);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response, 'تم توثيق الوردية بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * ⑦ POST /api/shifts/:id/reopen - Reopen shift
     */
    reopenShift = async (req, res, next) => {
        try {
            const { id } = req.params;
            const userId = req.user?.userId;
            const userRole = req.user?.role;
            if (!userId) {
                res.status(constants_1.HTTP_STATUS.UNAUTHORIZED).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'));
                return;
            }
            // Check permission (Admin only)
            if (userRole !== 'ADMIN') {
                throw new exceptions_1.ForbiddenException('ليس لديك صلاحية لهذه العملية');
            }
            const validation = dto_1.reopenShiftSchema.safeParse(req.body);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'));
                return;
            }
            const shift = await this.service.reopenShift(id, validation.data, userId);
            const response = response_dto_1.ShiftResponseDto.fromEntity(shift);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response, 'تم استرجاع الوردية بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * ⑧ GET /api/shifts/:id/summary - Get shift summary
     */
    getShiftSummary = async (req, res, next) => {
        try {
            const { id } = req.params;
            const summary = await this.service.getShiftSummary(id);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(summary));
        }
        catch (error) {
            next(error);
        }
    };
}
exports.ShiftController = ShiftController;
//# sourceMappingURL=ShiftController.js.map