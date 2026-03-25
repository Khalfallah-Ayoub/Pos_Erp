"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsController = void 0;
const constants_1 = require("../../../config/constants");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const analytics_dto_1 = require("../dto/analytics.dto");
/**
 * Analytics Controller
 */
class AnalyticsController {
    analyticsService;
    constructor(analyticsService) {
        this.analyticsService = analyticsService;
    }
    /**
     * GET /api/analytics/profit/daily - الأرباح اليومية
     */
    getDailyProfit = async (req, res, next) => {
        try {
            const date = req.query.date ? new Date(req.query.date) : new Date();
            const profit = await this.analyticsService.getDailyProfit(date);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(profit));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/profit/monthly - الأرباح الشهرية
     */
    getMonthlyProfit = async (req, res, next) => {
        try {
            const now = new Date();
            const year = req.query.year ? Number(req.query.year) : now.getFullYear();
            const month = req.query.month ? Number(req.query.month) : now.getMonth() + 1;
            const profit = await this.analyticsService.getMonthlyProfit(year, month);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(profit));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/profit/period - الأرباح لفترة معينة
     */
    getProfitByPeriod = async (req, res, next) => {
        try {
            const validation = analytics_dto_1.profitQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate ? new Date(validation.data.startDate) : new Date();
            const endDate = validation.data.endDate ? new Date(validation.data.endDate) : new Date();
            // Validate date range
            if (endDate < startDate) {
                throw new exceptions_1.ValidationException([
                    { field: 'endDate', message: 'End date must be greater than or equal to start date' },
                ]);
            }
            const profit = await this.analyticsService.calculateProfit(startDate, endDate);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(profit));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/profit/product/:productId - أرباح المنتج
     */
    getProductProfit = async (req, res, next) => {
        try {
            const { productId } = req.params;
            // Validate product exists
            const product = await this.analyticsService.validateProductExists(productId);
            if (!product) {
                throw new exceptions_1.NotFoundException('Product not found');
            }
            const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date();
            const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
            // Validate date range
            if (endDate < startDate) {
                throw new exceptions_1.ValidationException([
                    { field: 'endDate', message: 'End date must be greater than or equal to start date' },
                ]);
            }
            const profit = await this.analyticsService.getProductProfit(productId, startDate, endDate);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(profit));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/kpi/today - KPI لليوم
     */
    getTodayKPI = async (req, res, next) => {
        try {
            const kpi = await this.analyticsService.getTodayKPI();
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(kpi));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/kpi/month - KPI للشهر
     */
    getMonthKPI = async (req, res, next) => {
        try {
            const kpi = await this.analyticsService.getMonthKPI();
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(kpi));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/kpi/period - KPI لفترة معينة
     */
    getKPIByPeriod = async (req, res, next) => {
        try {
            const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date();
            const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
            // Validate date range
            if (endDate < startDate) {
                throw new exceptions_1.ValidationException([
                    { field: 'endDate', message: 'End date must be greater than or equal to start date' },
                ]);
            }
            const kpi = await this.analyticsService.getDashboardKPI(startDate, endDate);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(kpi));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/inventory/performance/:productId - أداء المنتج
     */
    getProductPerformance = async (req, res, next) => {
        try {
            const { productId } = req.params;
            // Validate product exists
            const product = await this.analyticsService.validateProductExists(productId);
            if (!product) {
                throw new exceptions_1.NotFoundException('Product not found');
            }
            const performance = await this.analyticsService.getInventoryPerformance(productId);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(performance));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/analytics/daily-summaries - الملخصات اليومية
     */
    getDailySummaries = async (req, res, next) => {
        try {
            const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date();
            const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
            const summaries = await this.analyticsService.getDailySummaries(startDate, endDate);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(summaries));
        }
        catch (error) {
            next(error);
        }
    };
}
exports.AnalyticsController = AnalyticsController;
//# sourceMappingURL=AnalyticsController.js.map