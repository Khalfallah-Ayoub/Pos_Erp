"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseController = void 0;
const dto_1 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
const ResponseDto_1 = require("../../../shared/dto/ResponseDto");
const constants_1 = require("../../../config/constants");
/**
 * Expense Controller - HTTP Handling Layer
 */
class ExpenseController {
    service;
    shiftService;
    constructor(service, shiftService) {
        this.service = service;
        this.shiftService = shiftService;
    }
    /**
     * Create new expense
     * POST /api/expenses
     * Auto-links to current open shift if one exists
     */
    create = async (req, res, next) => {
        try {
            const validation = dto_1.createExpenseSchema.safeParse(req.body);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة', validation.error.errors));
                return;
            }
            const userId = req.user?.userId;
            // Auto-link to current shift if one exists and no shiftId provided
            let shiftId = validation.data.shiftId;
            if (!shiftId && userId) {
                const currentShift = await this.shiftService.getCurrentShift(userId);
                if (currentShift) {
                    shiftId = currentShift.id;
                }
            }
            const data = {
                ...validation.data,
                shiftId, // Use auto-linked or provided shiftId (may be null if no shift)
                createdById: userId,
            };
            const expense = await this.service.createExpense(data);
            res.status(constants_1.HTTP_STATUS.CREATED).json(ResponseDto_1.ResponseDto.success(response_dto_1.ExpenseResponseDto.fromEntity(expense), 'تم إنشاء المصروف بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Get all expenses
     * GET /api/expenses
     */
    getAll = async (req, res, next) => {
        try {
            const queryData = {
                page: req.query.page ? Number(req.query.page) : 1,
                limit: req.query.limit ? Number(req.query.limit) : 10,
                sortBy: req.query.sortBy,
                sortOrder: req.query.sortOrder,
            };
            const validation = dto_1.querySchema.safeParse(queryData);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة'));
                return;
            }
            const { expenses, total } = await this.service.getAllExpenses(validation.data);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({
                data: response_dto_1.ExpenseResponseDto.fromMultiple(expenses),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / (validation.data.limit || 10)),
                },
            }));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Get expense by ID
     * GET /api/expenses/:id
     */
    getById = async (req, res, next) => {
        try {
            const expense = await this.service.getExpenseById(req.params.id);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response_dto_1.ExpenseResponseDto.fromEntity(expense)));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Update expense
     * PUT /api/expenses/:id
     */
    update = async (req, res, next) => {
        try {
            const validation = dto_1.updateExpenseSchema.safeParse(req.body);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'));
                return;
            }
            const expense = await this.service.updateExpense(req.params.id, validation.data);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response_dto_1.ExpenseResponseDto.fromEntity(expense), 'تم تحديث المصروف بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Mark expense as paid
     * POST /api/expenses/:id/mark-paid
     */
    markAsPaid = async (req, res, next) => {
        try {
            const expense = await this.service.markAsPaid(req.params.id);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response_dto_1.ExpenseResponseDto.fromEntity(expense), 'تم تحديث حالة المصروف إلى مدفوع'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Cancel expense
     * POST /api/expenses/:id/cancel
     */
    cancel = async (req, res, next) => {
        try {
            const validation = dto_1.cancelExpenseSchema.safeParse(req.body);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'));
                return;
            }
            const expense = await this.service.cancelExpense(req.params.id);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response_dto_1.ExpenseResponseDto.fromEntity(expense), 'تم إلغاء المصروف بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Delete expense
     * DELETE /api/expenses/:id
     */
    delete = async (req, res, next) => {
        try {
            await this.service.deleteExpense(req.params.id);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(null, 'تم حذف المصروف بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Get expenses by category
     * GET /api/expenses/category/:category
     */
    getByCategory = async (req, res, next) => {
        try {
            const queryData = {
                page: req.query.page ? Number(req.query.page) : 1,
                limit: req.query.limit ? Number(req.query.limit) : 10,
                sortBy: req.query.sortBy,
                sortOrder: req.query.sortOrder,
            };
            const validation = dto_1.querySchema.safeParse(queryData);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة'));
                return;
            }
            const { expenses, total } = await this.service.getExpensesByCategory(req.params.category, validation.data);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({
                data: response_dto_1.ExpenseResponseDto.fromMultiple(expenses),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / (validation.data.limit || 10)),
                },
            }));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Get expenses by status
     * GET /api/expenses/status/:status
     */
    getByStatus = async (req, res, next) => {
        try {
            const queryData = {
                page: req.query.page ? Number(req.query.page) : 1,
                limit: req.query.limit ? Number(req.query.limit) : 10,
                sortBy: req.query.sortBy,
                sortOrder: req.query.sortOrder,
            };
            const validation = dto_1.querySchema.safeParse(queryData);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة'));
                return;
            }
            const { expenses, total } = await this.service.getExpensesByStatus(req.params.status, validation.data);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({
                data: response_dto_1.ExpenseResponseDto.fromMultiple(expenses),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / (validation.data.limit || 10)),
                },
            }));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Get expenses by date range
     * GET /api/expenses/date-range?startDate=&endDate=
     */
    getByDateRange = async (req, res, next) => {
        try {
            const queryData = {
                ...req.query,
                startDate: req.query.startDate ? new Date(req.query.startDate) : undefined,
                endDate: req.query.endDate ? new Date(req.query.endDate) : undefined,
                page: req.query.page ? Number(req.query.page) : 1,
                limit: req.query.limit ? Number(req.query.limit) : 10,
            };
            const validation = dto_1.dateRangeSchema.safeParse(queryData);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة'));
                return;
            }
            const { expenses, total } = await this.service.getExpensesByDateRange(validation.data.startDate, validation.data.endDate, {
                page: validation.data.page,
                limit: validation.data.limit,
            });
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({
                data: response_dto_1.ExpenseResponseDto.fromMultiple(expenses),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / validation.data.limit),
                },
            }));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Search expenses
     * GET /api/expenses/search?q=
     */
    search = async (req, res, next) => {
        try {
            const query = req.query.q;
            if (!query) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'يجب توفير كلمة البحث'));
                return;
            }
            const queryData = {
                page: req.query.page ? Number(req.query.page) : 1,
                limit: req.query.limit ? Number(req.query.limit) : 10,
                sortBy: req.query.sortBy,
                sortOrder: req.query.sortOrder,
            };
            const validation = dto_1.querySchema.safeParse(queryData);
            if (!validation.success) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة'));
                return;
            }
            const { expenses, total } = await this.service.searchExpenses(query, validation.data);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({
                data: response_dto_1.ExpenseResponseDto.fromMultiple(expenses),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / (validation.data.limit || 10)),
                },
            }));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Get expense statistics
     * GET /api/expenses/statistics?startDate=&endDate=
     */
    getStatistics = async (req, res, next) => {
        try {
            const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
            const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
            if (startDate >= endDate) {
                res.status(constants_1.HTTP_STATUS.BAD_REQUEST).json(ResponseDto_1.ResponseDto.error(constants_1.ERROR_CODES.VALIDATION_ERROR, 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية'));
                return;
            }
            const stats = await this.service.getExpenseStatistics(startDate, endDate);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(response_dto_1.ExpenseStatsResponseDto.fromEntity(stats)));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * Handle errors and pass to global error handler
     */
    handleError(error, next) {
        next(error);
    }
}
exports.ExpenseController = ExpenseController;
//# sourceMappingURL=ExpenseController.js.map