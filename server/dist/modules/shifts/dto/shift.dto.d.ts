import { z } from 'zod';
/**
 * Open Shift Validation Schema
 */
export declare const openShiftSchema: z.ZodObject<{
    openingCash: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    openingCash: number;
    notes?: string | undefined;
}, {
    openingCash: number;
    notes?: string | undefined;
}>;
export type OpenShiftDto = z.infer<typeof openShiftSchema>;
/**
 * Close Shift Validation Schema
 */
export declare const closeShiftSchema: z.ZodObject<{
    actualCash: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    actualCash: number;
    notes?: string | undefined;
}, {
    actualCash: number;
    notes?: string | undefined;
}>;
export type CloseShiftDto = z.infer<typeof closeShiftSchema>;
/**
 * Reconcile Shift Validation Schema
 */
export declare const reconcileShiftSchema: z.ZodObject<{
    approvalNotes: z.ZodOptional<z.ZodString>;
    adjustmentReason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    approvalNotes?: string | undefined;
    adjustmentReason?: string | undefined;
}, {
    approvalNotes?: string | undefined;
    adjustmentReason?: string | undefined;
}>;
export type ReconcileShiftDto = z.infer<typeof reconcileShiftSchema>;
/**
 * Reopen Shift Validation Schema
 */
export declare const reopenShiftSchema: z.ZodObject<{
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    reason: string;
}, {
    reason: string;
}>;
export type ReopenShiftDto = z.infer<typeof reopenShiftSchema>;
/**
 * Query Parameters Validation Schema
 */
export declare const queryShiftSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<["OPEN", "CLOSED", "RECONCILED"]>>;
    date: z.ZodOptional<z.ZodEffects<z.ZodUnion<[z.ZodDate, z.ZodString]>, Date, string | Date>>;
    startDate: z.ZodOptional<z.ZodEffects<z.ZodUnion<[z.ZodDate, z.ZodString]>, Date, string | Date>>;
    endDate: z.ZodOptional<z.ZodEffects<z.ZodUnion<[z.ZodDate, z.ZodString]>, Date, string | Date>>;
    userId: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: "asc" | "desc";
    status?: "OPEN" | "CLOSED" | "RECONCILED" | undefined;
    userId?: string | undefined;
    date?: Date | undefined;
    startDate?: Date | undefined;
    endDate?: Date | undefined;
}, {
    status?: "OPEN" | "CLOSED" | "RECONCILED" | undefined;
    userId?: string | undefined;
    date?: string | Date | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    startDate?: string | Date | undefined;
    endDate?: string | Date | undefined;
}>;
export type QueryShiftDto = z.infer<typeof queryShiftSchema>;
/**
 * Date Range Shift Query
 */
export declare const dateRangeShiftSchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodEffects<z.ZodUnion<[z.ZodDate, z.ZodString]>, Date, string | Date>;
    endDate: z.ZodEffects<z.ZodUnion<[z.ZodDate, z.ZodString]>, Date, string | Date>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
    page?: number | undefined;
    limit?: number | undefined;
}>, {
    page: number;
    limit: number;
    startDate: Date;
    endDate: Date;
}, {
    startDate: string | Date;
    endDate: string | Date;
    page?: number | undefined;
    limit?: number | undefined;
}>;
export type DateRangeShiftDto = z.infer<typeof dateRangeShiftSchema>;
//# sourceMappingURL=shift.dto.d.ts.map