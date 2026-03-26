import { z } from 'zod';

/**
 * Report Query Schemas
 * Validation for all report API requests
 */

// ============================================================
// Date Parsing Helper
// ============================================================

const flexibleDateString = z.string()
  .regex(
    /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/,
    'Date must be in YYYY-MM-DD or ISO 8601 format (e.g., 2026-03-26 or 2026-03-26T18:34:50Z)'
  )
  .refine(
    (val) => {
      const date = new Date(val);
      return !isNaN(date.getTime());
    },
    { message: 'Invalid date value' }
  )
  .transform((val) => new Date(val));

// ============================================================
// Date Range Validation (Common across all reports)
// ============================================================

export const dateRangeSchema = z.object({
  startDate: flexibleDateString.or(z.date()),
  endDate: flexibleDateString.or(z.date()),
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

export const dailyFinancialSchema = z.object({
  date: flexibleDateString.or(z.date()),
});

export const monthlyFinancialSchema = z.object({
  year: z.number().int().min(2020).max(2100),
  month: z.number().int().min(1).max(12),
});

export const periodFinancialSchema = dateRangeSchema;

export const profitLossSchema = dateRangeSchema;

export const cashFlowSchema = dateRangeSchema;

// ============================================================
// Performance Report Queries
// ============================================================

export const salesPerformanceSchema = dateRangeSchema;

export const productPerformanceSchema = dateRangeSchema;

export const employeePerformanceSchema = z.object({
  startDate: flexibleDateString.or(z.date()).optional(),
  endDate: flexibleDateString.or(z.date()).optional(),
});

export const shiftPerformanceSchema = dateRangeSchema;

// ============================================================
// Dashboard Queries
// ============================================================

export const dashboardPeriodSchema = z.object({
  period: z.enum(['today', 'week', 'month', 'year']),
});

export const trendDashboardSchema = z.object({
  days: z.number().int().min(1).max(365),
});

// ============================================================
// Comparison Queries
// ============================================================

export const dailyComparisonSchema = z.object({
  date1: flexibleDateString.or(z.date()),
  date2: flexibleDateString.or(z.date()),
});

export const weeklyComparisonSchema = z.object({
  week1: z.number().int().min(1).max(53),
  week2: z.number().int().min(1).max(53),
  year: z.number().int().min(2020).max(2100),
});

// Alternative: Date-range based weekly comparison
export const weeklyComparisonByDateSchema = z.object({
  startDate1: flexibleDateString.or(z.date()),
  endDate1: flexibleDateString.or(z.date()),
  startDate2: flexibleDateString.or(z.date()),
  endDate2: flexibleDateString.or(z.date()),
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

export const monthlyComparisonSchema = z.object({
  month1: z.number().int().min(1).max(12),
  year1: z.number().int().min(2020).max(2100),
  month2: z.number().int().min(1).max(12),
  year2: z.number().int().min(2020).max(2100),
});

export const yearOverYearSchema = z.object({
  year: z.number().int().min(2020).max(2100),
});

// Alternative: Two-year comparison
export const yearOverYearTwoYearSchema = z.object({
  year1: z.number().int().min(2020).max(2100),
  year2: z.number().int().min(2020).max(2100),
}).refine(data => data.year1 !== data.year2, {
  message: 'year1 and year2 must be different',
  path: ['year2'],
});

export const customPeriodComparisonSchema = z.object({
  startDate1: flexibleDateString.or(z.date()),
  endDate1: flexibleDateString.or(z.date()),
  startDate2: flexibleDateString.or(z.date()),
  endDate2: flexibleDateString.or(z.date()),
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

export const validateDateRange = (data: unknown) => {
  return dateRangeSchema.safeParse(data);
};

export const validateDashboardPeriod = (data: unknown) => {
  return dashboardPeriodSchema.safeParse(data);
};
