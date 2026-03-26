"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const constants_1 = require("../../../config/constants");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const report_dto_1 = require("../dto/report.dto");
const response_dto_1 = require("../dto/response.dto");
/**
 * Report Controller
 * HTTP handlers for all reporting endpoints
 */
class ReportController {
    reportService;
    constructor(reportService) {
        this.reportService = reportService;
    }
    // ============================================================
    // FINANCIAL REPORTS
    // ============================================================
    /**
     * GET /api/reports/financial/daily?date=YYYY-MM-DD
     */
    getDailyFinancial = async (req, res, next) => {
        try {
            const validation = report_dto_1.dailyFinancialSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const date = validation.data.date;
            const report = await this.reportService.getDailyFinancial(date);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/financial/monthly?year=2026&month=3
     */
    getMonthlyFinancial = async (req, res, next) => {
        try {
            const validation = { data: { year: Number(req.query.year), month: Number(req.query.month) } };
            if (!validation.data.year || !validation.data.month || validation.data.month < 1 || validation.data.month > 12) {
                throw new exceptions_1.ValidationException([
                    { field: 'month', message: 'Month must be between 1 and 12' },
                ]);
            }
            const report = await this.reportService.getMonthlyFinancial(validation.data.year, validation.data.month);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/financial/period?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getPeriodFinancial = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getPeriodFinancial(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/financial/p-and-l?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getProfitLoss = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getProfitLoss(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/financial/cash-flow?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getCashFlow = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getCashFlow(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/financial/expenses?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getExpenseBreakdown = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getExpenseBreakdown(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/financial/revenue?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getRevenueBreakdown = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getRevenueBreakdown(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // PERFORMANCE REPORTS
    // ============================================================
    /**
     * GET /api/reports/performance/sales?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
     */
    getSalesPerformance = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getSalesPerformance(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getProductPerformance = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getProductPerformance(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getCategoryPerformance = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getCategoryPerformance(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getEmployeePerformance = async (req, res, next) => {
        try {
            const report = await this.reportService.getEmployeePerformance();
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getCustomerPerformance = async (req, res, next) => {
        try {
            const report = await this.reportService.getCustomerPerformance();
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getShiftPerformance = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getShiftPerformance(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getReturnRate = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getReturnRate(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getInventoryMovement = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getInventoryMovement(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getDiscountPromotion = async (req, res, next) => {
        try {
            const validation = report_dto_1.dateRangeSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const startDate = validation.data.startDate;
            const endDate = validation.data.endDate;
            const report = await this.reportService.getDiscountPromotion(startDate, endDate);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getDebtCollection = async (req, res, next) => {
        try {
            const report = await this.reportService.getDebtCollection();
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // DASHBOARDS
    // ============================================================
    /**
     * GET /api/reports/dashboards/executive?period=today|week|month|year
     */
    getExecutiveDashboard = async (req, res, next) => {
        try {
            const validation = report_dto_1.dashboardPeriodSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const dashboard = await this.reportService.getExecutiveDashboard(validation.data.period);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/dashboards/sales?period=today|week|month|year
     */
    getSalesDashboard = async (req, res, next) => {
        try {
            const validation = report_dto_1.dashboardPeriodSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const dashboard = await this.reportService.getSalesDashboard(validation.data.period);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/dashboards/financial?period=today|week|month|year
     */
    getFinancialDashboard = async (req, res, next) => {
        try {
            const validation = report_dto_1.dashboardPeriodSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const dashboard = await this.reportService.getFinancialDashboard(validation.data.period);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/reports/dashboards/trends?days=30
     */
    getTrendDashboard = async (req, res, next) => {
        try {
            const days = Math.min(Math.max(parseInt(req.query.days) || 30, 1), 365);
            const dashboard = await this.reportService.getTrendDashboard(days);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getInventoryDashboard = async (req, res, next) => {
        try {
            const validation = report_dto_1.dashboardPeriodSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const dashboard = await this.reportService.getInventoryDashboard(validation.data.period);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getEmployeeDashboard = async (req, res, next) => {
        try {
            const validation = report_dto_1.dashboardPeriodSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const dashboard = await this.reportService.getEmployeeDashboard(validation.data.period);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getCustomerDashboard = async (req, res, next) => {
        try {
            const validation = report_dto_1.dashboardPeriodSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path?.join('.') || 'unknown',
                    message: e.message,
                })));
            }
            const dashboard = await this.reportService.getCustomerDashboard(validation.data.period);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    getHealthDashboard = async (req, res, next) => {
        try {
            const dashboard = await this.reportService.getHealthDashboard();
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(dashboard);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // COMPARISON REPORTS
    // ============================================================
    compareDailyPeriods = async (req, res, next) => {
        try {
            const { date1, date2 } = req.query;
            if (!date1 || !date2)
                throw new exceptions_1.ValidationException([{ field: 'dates', message: 'date1 and date2 required' }]);
            const report = await this.reportService.compareDailyPeriods(new Date(date1), new Date(date2));
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    compareWeeklyPeriods = async (req, res, next) => {
        try {
            const validation = report_dto_1.weeklyComparisonByDateSchema.safeParse({
                startDate1: req.query.startDate1,
                endDate1: req.query.endDate1,
                startDate2: req.query.startDate2,
                endDate2: req.query.endDate2,
            });
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const startDate1 = validation.data.startDate1;
            const endDate1 = validation.data.endDate1;
            const startDate2 = validation.data.startDate2;
            const endDate2 = validation.data.endDate2;
            const report = await this.reportService.compareWeeklyByDateRange(startDate1, endDate1, startDate2, endDate2);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    compareMonthlyPeriods = async (req, res, next) => {
        try {
            const { month1, year1, month2, year2 } = req.query;
            if (!month1 || !year1 || !month2 || !year2)
                throw new exceptions_1.ValidationException([{ field: 'params', message: 'month1, year1, month2, year2 required' }]);
            const report = await this.reportService.compareMonthly(parseInt(month1), parseInt(year1), parseInt(month2), parseInt(year2));
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    compareYearOverYear = async (req, res, next) => {
        try {
            const validation = report_dto_1.yearOverYearTwoYearSchema.safeParse({
                year1: req.query.year1 ? parseInt(req.query.year1) : undefined,
                year2: req.query.year2 ? parseInt(req.query.year2) : undefined,
            });
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const report = await this.reportService.compareYearOverYear(validation.data.year1, validation.data.year2);
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
    compareCustomPeriods = async (req, res, next) => {
        try {
            const { startDate1, endDate1, startDate2, endDate2 } = req.query;
            if (!startDate1 || !endDate1 || !startDate2 || !endDate2)
                throw new exceptions_1.ValidationException([{ field: 'dates', message: 'All date parameters required' }]);
            const report = await this.reportService.compareCustomPeriods(new Date(startDate1), new Date(endDate1), new Date(startDate2), new Date(endDate2));
            const cleaned = response_dto_1.FinancialReportResponseDto.cleanDecimals(report);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(cleaned));
        }
        catch (error) {
            next(error);
        }
    };
}
exports.ReportController = ReportController;
//# sourceMappingURL=ReportController.js.map