"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebtController = void 0;
const dto_1 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
const exceptions_1 = require("../../../shared/exceptions");
const dto_2 = require("../../../shared/dto");
const constants_1 = require("../../../config/constants");
const service_1 = require("../service");
class DebtController {
    debtService;
    constructor(debtService) {
        this.debtService = debtService;
    }
    /**
     * CREATE - إنشاء دين جديد
     */
    create = async (req, res, next) => {
        try {
            const validation = dto_1.createDebtSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const data = {
                ...validation.data,
                dueDate: validation.data.dueDate ? new Date(validation.data.dueDate) : undefined,
            };
            const debt = await this.debtService.createDebt(data);
            const response = response_dto_1.DebtWithPaymentsResponseDto.fromEntity(debt);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET ALL - الحصول على جميع الديون مع التصفيح والترتيب
     */
    getAll = async (req, res, next) => {
        try {
            const validation = dto_1.debtQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.debtService.getAllDebts(validation.data);
            const response = response_dto_1.DebtResponseDto.fromEntities(result.debts);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: Math.ceil(result.total / validation.data.limit),
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET BY ID - الحصول على دين محدد مع الدفعات
     */
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const debt = await this.debtService.getDebtById(id);
            const response = response_dto_1.DebtWithPaymentsResponseDto.fromEntity(debt);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            if (error instanceof service_1.DebtNotFoundError) {
                return next(new exceptions_1.NotFoundException(error.message));
            }
            this.handleError(error, next);
        }
    };
    /**
     * UPDATE - تحديث معلومات الدين (تاريخ الاستحقاق والملاحظات فقط)
     */
    update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_1.updateDebtSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const data = {
                ...validation.data,
                dueDate: validation.data.dueDate ? new Date(validation.data.dueDate) : undefined,
            };
            const debt = await this.debtService.updateDebt(id, data);
            const response = response_dto_1.DebtWithPaymentsResponseDto.fromEntity(debt);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            if (error instanceof service_1.DebtNotFoundError) {
                return next(new exceptions_1.NotFoundException(error.message));
            }
            if (error instanceof service_1.InvalidDueDateError) {
                return next(new exceptions_1.UnprocessableEntityException(error.message));
            }
            this.handleError(error, next);
        }
    };
    /**
     * DELETE - حذف دين (soft delete)
     */
    delete = async (req, res, next) => {
        try {
            const { id } = req.params;
            const debt = await this.debtService.deleteDebt(id);
            const response = response_dto_1.DebtResponseDto.fromEntity(debt);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            if (error instanceof service_1.DebtNotFoundError) {
                return next(new exceptions_1.NotFoundException(error.message));
            }
            this.handleError(error, next);
        }
    };
    /**
     * RESTORE - استعادة دين محذوف
     */
    restore = async (req, res, next) => {
        try {
            const { id } = req.params;
            const debt = await this.debtService.restoreDebt(id);
            const response = response_dto_1.DebtWithPaymentsResponseDto.fromEntity(debt);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            if (error instanceof service_1.DebtNotFoundError) {
                return next(new exceptions_1.NotFoundException(error.message));
            }
            this.handleError(error, next);
        }
    };
    /**
     * GET BY CUSTOMER - الحصول على ديون عميل محدد
     */
    getByCustomer = async (req, res, next) => {
        try {
            const { customerId } = req.params;
            const validation = dto_1.debtQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.debtService.getDebtsByCustomer(customerId, validation.data);
            const response = response_dto_1.DebtResponseDto.fromEntities(result.debts);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: Math.ceil(result.total / validation.data.limit),
            }));
        }
        catch (error) {
            if (error instanceof service_1.CustomerNotFoundError) {
                return next(new exceptions_1.NotFoundException(error.message));
            }
            this.handleError(error, next);
        }
    };
    /**
     * GET BY STATUS - الحصول على ديون حسب الحالة
     */
    getByStatus = async (req, res, next) => {
        try {
            const { status } = req.params;
            const validation = dto_1.debtQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.debtService.getDebtsByStatus(status, validation.data);
            const response = response_dto_1.DebtResponseDto.fromEntities(result.debts);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: Math.ceil(result.total / validation.data.limit),
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET OVERDUE - الحصول على الديون المتأخرة
     */
    getOverdue = async (req, res, next) => {
        try {
            const validation = dto_1.debtQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.debtService.getOverdueDebts(validation.data);
            const response = response_dto_1.DebtResponseDto.fromEntities(result.debts);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: Math.ceil(result.total / validation.data.limit),
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * SEARCH - البحث عن ديون
     */
    search = async (req, res, next) => {
        try {
            const { q } = req.query;
            if (!q || typeof q !== 'string') {
                throw new exceptions_1.ValidationException([{ field: 'q', message: 'نص البحث مطلوب' }]);
            }
            const validation = dto_1.debtQuerySchema.safeParse({ ...req.query, page: parseInt(req.query.page) || 1 });
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.debtService.searchDebts(q, validation.data);
            const response = response_dto_1.DebtResponseDto.fromEntities(result.debts);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: Math.ceil(result.total / validation.data.limit),
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * RECORD PAYMENT - تسجيل دفعة
     */
    recordPayment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_1.recordPaymentSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const debt = await this.debtService.recordPayment(id, validation.data);
            const response = response_dto_1.DebtWithPaymentsResponseDto.fromEntity(debt);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            if (error instanceof service_1.DebtNotFoundError) {
                return next(new exceptions_1.NotFoundException(error.message));
            }
            if (error instanceof service_1.InvalidPaymentAmountError ||
                error instanceof service_1.DebtAlreadyPaidError) {
                return next(new exceptions_1.UnprocessableEntityException(error.message));
            }
            this.handleError(error, next);
        }
    };
    /**
     * GET STATISTICS - الحصول على إحصائيات الديون
     */
    getStatistics = async (req, res, next) => {
        try {
            const stats = await this.debtService.getStatistics();
            const response = response_dto_1.DebtStatisticsResponseDto.fromEntity(stats);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET AGING REPORT - تقرير الآجال/التقادم
     */
    getAgingReport = async (req, res, next) => {
        try {
            const { customerId } = req.query;
            const reports = await this.debtService.getAgingReport(customerId ? customerId : undefined);
            const response = response_dto_1.AgingReportResponseDto.fromEntities(reports);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            if (error instanceof service_1.CustomerNotFoundError) {
                return next(new exceptions_1.NotFoundException(error.message));
            }
            this.handleError(error, next);
        }
    };
    /**
     * Error handler
     */
    handleError(error, next) {
        const errorName = error.name || error.constructor.name;
        if (error.name === 'ValidationException') {
            return next(error);
        }
        // Handle custom domain errors
        if (errorName === 'DebtNotFoundError') {
            return next(new exceptions_1.NotFoundException(error.message));
        }
        if (errorName === 'CustomerNotFoundError') {
            return next(new exceptions_1.ValidationException([{
                    field: 'customerId',
                    message: error.message,
                }]));
        }
        if (errorName === 'InvalidPaymentAmountError') {
            return next(new exceptions_1.UnprocessableEntityException(error.message));
        }
        if (errorName === 'InvalidDueDateError') {
            return next(new exceptions_1.UnprocessableEntityException(error.message));
        }
        if (errorName === 'DebtAlreadyPaidError') {
            return next(new exceptions_1.UnprocessableEntityException(error.message));
        }
        // Generic error
        next(new Error(error.message || 'حدث خطأ غير متوقع'));
    }
}
exports.DebtController = DebtController;
//# sourceMappingURL=DebtController.js.map