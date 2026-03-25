import { z } from 'zod';
export declare const profitQuerySchema: z.ZodObject<{
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    period: z.ZodDefault<z.ZodEnum<["daily", "monthly", "yearly"]>>;
}, "strip", z.ZodTypeAny, {
    period: "daily" | "monthly" | "yearly";
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    startDate?: string | undefined;
    endDate?: string | undefined;
    period?: "daily" | "monthly" | "yearly" | undefined;
}>;
export declare const dashboardQuerySchema: z.ZodObject<{
    period: z.ZodDefault<z.ZodEnum<["today", "week", "month", "year"]>>;
}, "strip", z.ZodTypeAny, {
    period: "today" | "week" | "month" | "year";
}, {
    period?: "today" | "week" | "month" | "year" | undefined;
}>;
export declare const dateRangeSchema: z.ZodObject<{
    startDate: z.ZodString;
    endDate: z.ZodString;
}, "strip", z.ZodTypeAny, {
    startDate: string;
    endDate: string;
}, {
    startDate: string;
    endDate: string;
}>;
export type ProfitQueryDto = z.infer<typeof profitQuerySchema>;
export type DashboardQueryDto = z.infer<typeof dashboardQuerySchema>;
//# sourceMappingURL=analytics.dto.d.ts.map