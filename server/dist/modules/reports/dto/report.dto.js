"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDashboardPeriod = exports.validateDateRange = exports.customPeriodComparisonSchema = exports.yearOverYearTwoYearSchema = exports.yearOverYearSchema = exports.monthlyComparisonSchema = exports.weeklyComparisonByDateSchema = exports.weeklyComparisonSchema = exports.dailyComparisonSchema = exports.trendDashboardSchema = exports.dashboardPeriodSchema = exports.shiftPerformanceSchema = exports.employeePerformanceSchema = exports.productPerformanceSchema = exports.salesPerformanceSchema = exports.cashFlowSchema = exports.profitLossSchema = exports.periodFinancialSchema = exports.monthlyFinancialSchema = exports.dailyFinancialSchema = exports.dateRangeSchema = void 0;
const zod_1 = require("zod");
/**
 * Report Query Schemas
 * Validation for all report API requests
 */
// ============================================================
// Date Parsing Helper
// ============================================================
const flexibleDateString = zod_1.z.string()
    .regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/, 'Date must be in YYYY-MM-DD or ISO 8601 format (e.g., 2026-03-26 or 2026-03-26T18:34:50Z)')
    .refine((val) => {
    const date = new Date(val);
    return !isNaN(date.getTime());
}, { message: 'Invalid date value' })
    .transform((val) => new Date(val));
// ============================================================
// Date Range Validation (Common across all reports)
// ============================================================
exports.dateRangeSchema = zod_1.z.object({
    startDate: flexibleDateString.or(zod_1.z.date()),
    endDate: flexibleDateString.or(zod_1.z.date()),
}).refine(data => {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    return end >= start;
}, {
    message: 'End date must be after or equal to start date',
    path: ['endDate'],
});
// ============================================================
// Financial Report Queries
// ============================================================
exports.dailyFinancialSchema = zod_1.z.object({
    date: flexibleDateString.or(zod_1.z.date()),
});
exports.monthlyFinancialSchema = zod_1.z.object({
    year: zod_1.z.number().int().min(2020).max(2100),
    month: zod_1.z.number().int().min(1).max(12),
});
exports.periodFinancialSchema = exports.dateRangeSchema;
exports.profitLossSchema = exports.dateRangeSchema;
exports.cashFlowSchema = exports.dateRangeSchema;
// ============================================================
// Performance Report Queries
// ============================================================
exports.salesPerformanceSchema = exports.dateRangeSchema;
exports.productPerformanceSchema = exports.dateRangeSchema;
exports.employeePerformanceSchema = zod_1.z.object({
    startDate: flexibleDateString.or(zod_1.z.date()).optional(),
    endDate: flexibleDateString.or(zod_1.z.date()).optional(),
});
exports.shiftPerformanceSchema = exports.dateRangeSchema;
// ============================================================
// Dashboard Queries
// ============================================================
exports.dashboardPeriodSchema = zod_1.z.object({
    period: zod_1.z.enum(['today', 'week', 'month', 'year']),
});
exports.trendDashboardSchema = zod_1.z.object({
    days: zod_1.z.number().int().min(1).max(365),
});
// ============================================================
// Comparison Queries
// ============================================================
exports.dailyComparisonSchema = zod_1.z.object({
    date1: flexibleDateString.or(zod_1.z.date()),
    date2: flexibleDateString.or(zod_1.z.date()),
});
exports.weeklyComparisonSchema = zod_1.z.object({
    week1: zod_1.z.number().int().min(1).max(53),
    week2: zod_1.z.number().int().min(1).max(53),
    year: zod_1.z.number().int().min(2020).max(2100),
});
// Alternative: Date-range based weekly comparison
exports.weeklyComparisonByDateSchema = zod_1.z.object({
    startDate1: flexibleDateString.or(zod_1.z.date()),
    endDate1: flexibleDateString.or(zod_1.z.date()),
    startDate2: flexibleDateString.or(zod_1.z.date()),
    endDate2: flexibleDateString.or(zod_1.z.date()),
}).refine(data => {
    const end1 = new Date(data.endDate1);
    const start1 = new Date(data.startDate1);
    return end1 >= start1;
}, {
    message: 'Period 1 end date must be after or equal to start date',
    path: ['endDate1'],
}).refine(data => {
    const end2 = new Date(data.endDate2);
    const start2 = new Date(data.startDate2);
    return end2 >= start2;
}, {
    message: 'Period 2 end date must be after or equal to start date',
    path: ['endDate2'],
});
exports.monthlyComparisonSchema = zod_1.z.object({
    month1: zod_1.z.number().int().min(1).max(12),
    year1: zod_1.z.number().int().min(2020).max(2100),
    month2: zod_1.z.number().int().min(1).max(12),
    year2: zod_1.z.number().int().min(2020).max(2100),
});
exports.yearOverYearSchema = zod_1.z.object({
    year: zod_1.z.number().int().min(2020).max(2100),
});
// Alternative: Two-year comparison
exports.yearOverYearTwoYearSchema = zod_1.z.object({
    year1: zod_1.z.number().int().min(2020).max(2100),
    year2: zod_1.z.number().int().min(2020).max(2100),
}).refine(data => data.year1 !== data.year2, {
    message: 'year1 and year2 must be different',
    path: ['year2'],
});
exports.customPeriodComparisonSchema = zod_1.z.object({
    startDate1: flexibleDateString.or(zod_1.z.date()),
    endDate1: flexibleDateString.or(zod_1.z.date()),
    startDate2: flexibleDateString.or(zod_1.z.date()),
    endDate2: flexibleDateString.or(zod_1.z.date()),
}).refine(data => {
    const end1 = new Date(data.endDate1);
    const start1 = new Date(data.startDate1);
    return end1 >= start1;
}, {
    message: 'Period 1 end date must be after or equal to start date',
    path: ['endDate1'],
}).refine(data => {
    const end2 = new Date(data.endDate2);
    const start2 = new Date(data.startDate2);
    return end2 >= start2;
}, {
    message: 'Period 2 end date must be after or equal to start date',
    path: ['endDate2'],
});
// ============================================================
// Export Validation Functions
// ============================================================
const validateDateRange = (data) => {
    return exports.dateRangeSchema.safeParse(data);
};
exports.validateDateRange = validateDateRange;
const validateDashboardPeriod = (data) => {
    return exports.dashboardPeriodSchema.safeParse(data);
};
exports.validateDashboardPeriod = validateDashboardPeriod;
//# sourceMappingURL=report.dto.js.map