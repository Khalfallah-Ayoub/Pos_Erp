import { z } from 'zod';
export declare const dateRangeSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>;
export declare const dailyFinancialSchema: z.ZodObject<{
    date: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    date: Date;
}, {
    date: string | Date;
}>;
export declare const monthlyFinancialSchema: z.ZodObject<{
    year: z.ZodNumber;
    month: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    month: number;
    year: number;
}, {
    month: number;
    year: number;
}>;
export declare const periodFinancialSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>;
export declare const profitLossSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>;
export declare const cashFlowSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>;
export declare const salesPerformanceSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>;
export declare const productPerformanceSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>;
export declare const employeePerformanceSchema: z.ZodObject<{
    startDate: z.ZodOptional<z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>>;
    endDate: z.ZodOptional<z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>>;
}, "strip", z.ZodTypeAny, {
    startDate?: Date | undefined;
    endDate?: Date | undefined;
}, {
    startDate?: string | Date | undefined;
    endDate?: string | Date | undefined;
}>;
export declare const shiftPerformanceSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>, {
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
}>;
export declare const dashboardPeriodSchema: z.ZodObject<{
    period: z.ZodEnum<["today", "week", "month", "year"]>;
}, "strip", z.ZodTypeAny, {
    period: "today" | "week" | "month" | "year";
}, {
    period: "today" | "week" | "month" | "year";
}>;
export declare const trendDashboardSchema: z.ZodObject<{
    days: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    days: number;
}, {
    days: number;
}>;
export declare const dailyComparisonSchema: z.ZodObject<{
    date1: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    date2: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    date1: Date;
    date2: Date;
}, {
    date1: string | Date;
    date2: string | Date;
}>;
export declare const weeklyComparisonSchema: z.ZodObject<{
    week1: z.ZodNumber;
    week2: z.ZodNumber;
    year: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    year: number;
    week1: number;
    week2: number;
}, {
    year: number;
    week1: number;
    week2: number;
}>;
export declare const weeklyComparisonByDateSchema: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    startDate1: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate1: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    startDate2: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate2: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate1: Date;
    endDate1: Date;
    startDate2: Date;
    endDate2: Date;
}, {
    startDate1: string | Date;
    endDate1: string | Date;
    startDate2: string | Date;
    endDate2: string | Date;
}>, {
    startDate1: Date;
    endDate1: Date;
    startDate2: Date;
    endDate2: Date;
}, {
    startDate1: string | Date;
    endDate1: string | Date;
    startDate2: string | Date;
    endDate2: string | Date;
}>, {
    startDate1: Date;
    endDate1: Date;
    startDate2: Date;
    endDate2: Date;
}, {
    startDate1: string | Date;
    endDate1: string | Date;
    startDate2: string | Date;
    endDate2: string | Date;
}>;
export declare const monthlyComparisonSchema: z.ZodObject<{
    month1: z.ZodNumber;
    year1: z.ZodNumber;
    month2: z.ZodNumber;
    year2: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    month1: number;
    year1: number;
    month2: number;
    year2: number;
}, {
    month1: number;
    year1: number;
    month2: number;
    year2: number;
}>;
export declare const yearOverYearSchema: z.ZodObject<{
    year: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    year: number;
}, {
    year: number;
}>;
export declare const yearOverYearTwoYearSchema: z.ZodEffects<z.ZodObject<{
    year1: z.ZodNumber;
    year2: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    year1: number;
    year2: number;
}, {
    year1: number;
    year2: number;
}>, {
    year1: number;
    year2: number;
}, {
    year1: number;
    year2: number;
}>;
export declare const customPeriodComparisonSchema: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    startDate1: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate1: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    startDate2: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
    endDate2: z.ZodUnion<[z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, Date, string>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    startDate1: Date;
    endDate1: Date;
    startDate2: Date;
    endDate2: Date;
}, {
    startDate1: string | Date;
    endDate1: string | Date;
    startDate2: string | Date;
    endDate2: string | Date;
}>, {
    startDate1: Date;
    endDate1: Date;
    startDate2: Date;
    endDate2: Date;
}, {
    startDate1: string | Date;
    endDate1: string | Date;
    startDate2: string | Date;
    endDate2: string | Date;
}>, {
    startDate1: Date;
    endDate1: Date;
    startDate2: Date;
    endDate2: Date;
}, {
    startDate1: string | Date;
    endDate1: string | Date;
    startDate2: string | Date;
    endDate2: string | Date;
}>;
export declare const validateDateRange: (data: unknown) => z.SafeParseReturnType<{
    startDate: string | Date;
    endDate: string | Date;
}, {
    startDate: Date;
    endDate: Date;
}>;
export declare const validateDashboardPeriod: (data: unknown) => z.SafeParseReturnType<{
    period: "today" | "week" | "month" | "year";
}, {
    period: "today" | "week" | "month" | "year";
}>;
//# sourceMappingURL=report.dto.d.ts.map