"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockController = void 0;
const constants_1 = require("../../../config/constants");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const UnprocessableEntityException_1 = require("../../../shared/exceptions/UnprocessableEntityException");
const dto_2 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
const service_1 = require("../service");
/**
 * Stock Controller - معالجة الطلبات
 */
class StockController {
    stockService;
    constructor(stockService) {
        this.stockService = stockService;
    }
    /**
     * POST /api/stock/:productId/add - إضافة مخزون
     */
    add = async (req, res, next) => {
        try {
            const validation = dto_2.addStockSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { productId } = req.params;
            const userId = req.userId;
            const movement = await this.stockService.addStock(productId, validation.data.quantity, validation.data.reason, validation.data.reference, validation.data.notes, userId);
            const response = new response_dto_1.StockMovementResponseDto(movement);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_1.ResponseDto.success(response, 'تم إضافة المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/stock/:productId/remove - إنقاص مخزون
     */
    remove = async (req, res, next) => {
        try {
            const validation = dto_2.removeStockSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { productId } = req.params;
            const userId = req.userId;
            const movement = await this.stockService.removeStock(productId, validation.data.quantity, validation.data.reason, validation.data.reference, validation.data.notes, userId);
            const response = new response_dto_1.StockMovementResponseDto(movement);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم إنقاص المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/stock/:productId/adjust - تصحيح المخزون
     */
    adjust = async (req, res, next) => {
        try {
            const validation = dto_2.adjustStockSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { productId } = req.params;
            const userId = req.userId;
            const movement = await this.stockService.adjustStock(productId, validation.data.newQuantity, validation.data.reason, validation.data.notes, userId);
            const response = new response_dto_1.StockMovementResponseDto(movement);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_1.ResponseDto.success(response, 'تم تصحيح المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/stock/transfer - نقل المخزون
     */
    transfer = async (req, res, next) => {
        try {
            const validation = dto_2.transferStockSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { productId: fromProductId } = req.params;
            const userId = req.userId;
            await this.stockService.transferStock(fromProductId, validation.data.toProductId, validation.data.quantity, validation.data.reason, userId);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم نقل المخزون بنجاح'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/:productId/balance - رصيد منتج
     */
    getBalance = async (req, res, next) => {
        try {
            const { productId } = req.params;
            const balance = await this.stockService.getBalance(productId);
            const response = new response_dto_1.StockBalanceResponseDto(balance);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/balances - جميع الأرصدة
     */
    getBalances = async (req, res, next) => {
        try {
            const validation = dto_2.stockQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { balances, total, pagination } = await this.stockService.getBalances(validation.data);
            const response = response_dto_1.StockBalanceResponseDto.fromEntities(balances);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.paginated(response, pagination));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/valuation - قيمة المخزون
     */
    getValuation = async (req, res, next) => {
        try {
            const valuation = await this.stockService.getValuation();
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(valuation));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/summary - ملخص المخزون
     */
    getSummary = async (req, res, next) => {
        try {
            const summary = await this.stockService.getSummary();
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(summary));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/low-stock - المنتجات ذات المخزون المنخفض
     */
    getLowStock = async (req, res, next) => {
        try {
            const limit = req.query.limit ? Number(req.query.limit) : 20;
            const products = await this.stockService.getLowStockProducts(limit);
            const response = response_dto_1.StockBalanceResponseDto.fromEntities(products);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/overstock - الإفراط في المخزون
     */
    getOverstock = async (req, res, next) => {
        try {
            const limit = req.query.limit ? Number(req.query.limit) : 20;
            const products = await this.stockService.getOverstockProducts(limit);
            const response = response_dto_1.StockBalanceResponseDto.fromEntities(products);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/:productId/movements - حركات المنتج
     */
    getMovements = async (req, res, next) => {
        try {
            const validation = dto_2.movementQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { productId } = req.params;
            const queryData = validation.data;
            // Check if product exists
            await this.stockService.getBalance(productId);
            const { movements, total, pagination } = await this.stockService.getMovements({
                ...queryData,
                productId,
                startDate: queryData.startDate ? new Date(queryData.startDate) : undefined,
                endDate: queryData.endDate ? new Date(queryData.endDate) : undefined,
            });
            const response = response_dto_1.StockMovementResponseDto.fromEntities(movements);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.paginated(response, pagination));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/:productId/balance-history - سجل التوازن
     */
    getBalanceHistory = async (req, res, next) => {
        try {
            const { productId } = req.params;
            const history = await this.stockService.getBalanceHistory(productId);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(history));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/alerts/critical - التنبيهات الحرجة
     */
    getCriticalAlerts = async (req, res, next) => {
        try {
            const alerts = await this.stockService.getCriticalAlerts();
            const response = response_dto_1.StockAlertResponseDto.fromEntities(alerts);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/stock/alerts/warning - تنبيهات التحذير
     */
    getWarningAlerts = async (req, res, next) => {
        try {
            const alerts = await this.stockService.getWarningAlerts();
            const response = response_dto_1.StockAlertResponseDto.fromEntities(alerts);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * معالجة الأخطاء
     */
    handleError(error, next) {
        if (error instanceof exceptions_1.ValidationException) {
            return next(error);
        }
        if (error instanceof service_1.ProductNotFoundError) {
            return next(new exceptions_1.NotFoundException(error.message));
        }
        if (error instanceof service_1.InsufficientStockError) {
            return next(new UnprocessableEntityException_1.UnprocessableEntityException(error.message));
        }
        if (error instanceof service_1.InvalidQuantityError) {
            return next(new UnprocessableEntityException_1.UnprocessableEntityException(error.message));
        }
        // Handle Prisma NotFoundError
        if (error instanceof Error && error.name === 'PrismaClientKnownRequestError') {
            const err = error;
            if (err.code === 'P2025') {
                return next(new exceptions_1.NotFoundException('Product not found'));
            }
        }
        // Handle generic Prisma NotFoundError
        if (error instanceof Error && error.message.includes('No Product found')) {
            return next(new exceptions_1.NotFoundException('Product not found'));
        }
        next(error);
    }
}
exports.StockController = StockController;
//# sourceMappingURL=StockController.js.map