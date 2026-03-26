"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = exports.SaleController = void 0;
const dto_1 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
const exceptions_1 = require("../../../shared/exceptions");
const dto_2 = require("../../../shared/dto");
const constants_1 = require("../../../config/constants");
class SaleController {
    saleService;
    shiftService;
    constructor(saleService, shiftService) {
        this.saleService = saleService;
        this.shiftService = shiftService;
    }
    /**
     * CREATE - إنشاء مبيعة جديدة
     */
    create = async (req, res, next) => {
        try {
            // Extract userId from JWT token
            const userId = req.user?.userId;
            if (!userId) {
                throw new exceptions_1.UnauthorizedException('معرف المستخدم مطلوب');
            }
            const validation = dto_1.createSaleSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // Pass userId to service - service will validate shift exists
            const sale = await this.saleService.createSale(validation.data, userId);
            const response = response_dto_1.SaleWithItemsResponseDto.fromEntity(sale);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response, 'تم إنشاء المبيعة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET ALL - الحصول على جميع المبيعات
     */
    getAll = async (req, res, next) => {
        try {
            const validation = dto_1.saleQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.saleService.getAllSales(validation.data);
            const response = response_dto_1.SaleResponseDto.fromEntities(result.sales);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: result.pagination.totalPages,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET BY ID - الحصول على مبيعة بالمعرف
     */
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const sale = await this.saleService.getSaleById(id);
            if (!sale) {
                throw new exceptions_1.NotFoundException('المبيعة غير موجودة');
            }
            const response = response_dto_1.SaleWithItemsResponseDto.fromEntity(sale);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET BY INVOICE - الحصول على مبيعة برقم الفاتورة
     */
    getByInvoice = async (req, res, next) => {
        try {
            const { invoiceNumber } = req.params;
            const sale = await this.saleService.getSaleById(invoiceNumber);
            if (!sale) {
                throw new exceptions_1.NotFoundException('الفاتورة غير موجودة');
            }
            const response = response_dto_1.SaleWithItemsResponseDto.fromEntity(sale);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * UPDATE - تحديث مبيعة (الملاحظات فقط)
     */
    update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_1.updateSaleSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const sale = await this.saleService.updateSale(id, validation.data);
            const response = response_dto_1.SaleResponseDto.fromEntity(sale);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, 'تم تحديث المبيعة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * CANCEL - إلغاء مبيعة
     */
    cancel = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.saleService.cancelSale(id);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(null, 'تم إلغاء المبيعة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * SEARCH - البحث عن مبيعات
     */
    search = async (req, res, next) => {
        try {
            const validation = dto_1.saleSearchSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const sales = await this.saleService.searchSales(validation.data.q, validation.data.limit);
            const response = response_dto_1.SaleResponseDto.fromEntities(sales);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET BY CUSTOMER - المبيعات حسب العميل
     */
    getByCustomer = async (req, res, next) => {
        try {
            const { customerId } = req.params;
            const validation = dto_1.saleQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.saleService.getSalesByCustomer(customerId, validation.data);
            const response = response_dto_1.SaleResponseDto.fromEntities(result.sales);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: result.pagination.totalPages,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET BY DATE RANGE - المبيعات حسب التاريخ
     */
    getByDateRange = async (req, res, next) => {
        try {
            const validation = dto_1.saleByDateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.saleService.getSalesByDateRange(new Date(validation.data.startDate), new Date(validation.data.endDate), {
                page: validation.data.page,
                limit: validation.data.limit,
                sortBy: validation.data.sortBy,
                sortOrder: validation.data.sortOrder,
            });
            const response = response_dto_1.SaleResponseDto.fromEntities(result.sales);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: result.pagination.totalPages,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET BY STATUS - المبيعات حسب الحالة
     */
    getByStatus = async (req, res, next) => {
        try {
            const { status } = req.params;
            const validation = dto_1.saleQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.saleService.getSalesByStatus(status, validation.data);
            const response = response_dto_1.SaleResponseDto.fromEntities(result.sales);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: result.pagination.totalPages,
            }));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET PENDING PAYMENT - المبيعات التي تحتاج دفع
     */
    getPendingPayment = async (req, res, next) => {
        try {
            const validation = dto_1.saleQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.saleService.getPendingPaymentSales(validation.data);
            const response = response_dto_1.SaleResponseDto.fromEntities(result.sales);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.paginated(response, {
                page: validation.data.page,
                limit: validation.data.limit,
                total: result.total,
                totalPages: result.pagination.totalPages,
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
            const sale = await this.saleService.recordPayment(id, validation.data);
            const response = response_dto_1.SaleResponseDto.fromEntity(sale);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response, 'تم تسجيل الدفعة بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET BALANCE - الحصول على رصيد المبيعة
     */
    getBalance = async (req, res, next) => {
        try {
            const { id } = req.params;
            const balance = await this.saleService.getBalance(id);
            const response = response_dto_1.SaleBalanceResponseDto.fromEntity(balance);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET STATISTICS - إحصائيات المبيعات
     */
    getStatistics = async (req, res, next) => {
        try {
            const { startDate, endDate } = req.query;
            const stats = await this.saleService.getStatistics(startDate ? new Date(startDate) : undefined, endDate ? new Date(endDate) : undefined);
            const response = response_dto_1.SaleStatisticsResponseDto.fromEntity(stats);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET DAILY STATS - إحصائيات اليوم
     */
    getDailyStats = async (req, res, next) => {
        try {
            const { date } = req.query;
            const statsDate = date ? new Date(date) : new Date();
            const stats = await this.saleService.getDailyStats(statsDate);
            const response = response_dto_1.SaleStatisticsResponseDto.fromEntity(stats);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Error handler
     */
    handleError(error, next) {
        if (error instanceof exceptions_1.ValidationException) {
            next(error);
        }
        else if (error instanceof exceptions_1.NotFoundException) {
            next(error);
        }
        else if (error instanceof exceptions_1.UnprocessableEntityException) {
            next(error);
        }
        else if (error instanceof Error) {
            if (error.name === 'SaleNotFoundError') {
                next(new exceptions_1.NotFoundException(error.message));
            }
            else if (error.name === 'InvalidSaleDataError' || error.name === 'InvalidPaymentError') {
                next(new exceptions_1.UnprocessableEntityException([
                    {
                        field: 'sale',
                        message: error.message,
                    },
                ]));
            }
            else if (error.name === 'ProductNotFoundError') {
                next(new exceptions_1.NotFoundException(error.message));
            }
            else if (error.name === 'InsufficientStockError') {
                next(new exceptions_1.UnprocessableEntityException([
                    {
                        field: 'stock',
                        message: error.message,
                    },
                ]));
            }
            else {
                next(error);
            }
        }
        else {
            next(error);
        }
    }
}
exports.SaleController = SaleController;
exports.default = SaleController;
//# sourceMappingURL=SaleController.js.map