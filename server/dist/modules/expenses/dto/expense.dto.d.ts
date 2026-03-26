import { z } from 'zod';
/**
 * Create Expense Validation Schema
 */
export declare const createExpenseSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodEnum<["RENT", "ELECTRICITY", "INTERNET", "SALARY", "MAINTENANCE", "LOSS", "DAMAGE", "TRANSPORT", "OTHER"]>;
    amount: z.ZodNumber;
    expenseDate: z.ZodOptional<z.ZodEffects<z.ZodUnion<[z.ZodDate, z.ZodString]>, Date, string | Date>>;
    supplierId: z.ZodOptional<z.ZodString>;
    purchaseOrderId: z.ZodOptional<z.ZodString>;
    shiftId: z.ZodOptional<z.ZodString>;
    attachmentUrls: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    notes: z.ZodOptional<z.ZodString>;
    createdById: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    category: "DAMAGE" | "RENT" | "ELECTRICITY" | "INTERNET" | "SALARY" | "MAINTENANCE" | "LOSS" | "TRANSPORT" | "OTHER";
    amount: number;
    title: string;
    createdById?: string | undefined;
    notes?: string | undefined;
    description?: string | undefined;
    shiftId?: string | undefined;
    expenseDate?: Date | undefined;
    supplierId?: string | undefined;
    purchaseOrderId?: string | undefined;
    attachmentUrls?: string[] | undefined;
}, {
    category: "DAMAGE" | "RENT" | "ELECTRICITY" | "INTERNET" | "SALARY" | "MAINTENANCE" | "LOSS" | "TRANSPORT" | "OTHER";
    amount: number;
    title: string;
    createdById?: string | undefined;
    notes?: string | undefined;
    description?: string | undefined;
    shiftId?: string | undefined;
    expenseDate?: string | Date | undefined;
    supplierId?: string | undefined;
    purchaseOrderId?: string | undefined;
    attachmentUrls?: string[] | undefined;
}>;
export type CreateExpenseDto = z.infer<typeof createExpenseSchema>;
/**
 * Update Expense Validation Schema
 */
export declare const updateExpenseSchema: z.ZodEffects<z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    category: z.ZodOptional<z.ZodEnum<["RENT", "ELECTRICITY", "INTERNET", "SALARY", "MAINTENANCE", "LOSS", "DAMAGE", "TRANSPORT", "OTHER"]>>;
    amount: z.ZodOptional<z.ZodNumber>;
    expenseDate: z.ZodOptional<z.ZodOptional<z.ZodEffects<z.ZodUnion<[z.ZodDate, z.ZodString]>, Date, string | Date>>>;
    supplierId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    purchaseOrderId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    shiftId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    attachmentUrls: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    notes: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    createdById: z.ZodOptional<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    category?: "DAMAGE" | "RENT" | "ELECTRICITY" | "INTERNET" | "SALARY" | "MAINTENANCE" | "LOSS" | "TRANSPORT" | "OTHER" | undefined;
    createdById?: string | undefined;
    notes?: string | undefined;
    amount?: number | undefined;
    description?: string | undefined;
    shiftId?: string | undefined;
    title?: string | undefined;
    expenseDate?: Date | undefined;
    supplierId?: string | undefined;
    purchaseOrderId?: string | undefined;
    attachmentUrls?: string[] | undefined;
}, {
    category?: "DAMAGE" | "RENT" | "ELECTRICITY" | "INTERNET" | "SALARY" | "MAINTENANCE" | "LOSS" | "TRANSPORT" | "OTHER" | undefined;
    createdById?: string | undefined;
    notes?: string | undefined;
    amount?: number | undefined;
    description?: string | undefined;
    shiftId?: string | undefined;
    title?: string | undefined;
    expenseDate?: string | Date | undefined;
    supplierId?: string | undefined;
    purchaseOrderId?: string | undefined;
    attachmentUrls?: string[] | undefined;
}>, {
    category?: "DAMAGE" | "RENT" | "ELECTRICITY" | "INTERNET" | "SALARY" | "MAINTENANCE" | "LOSS" | "TRANSPORT" | "OTHER" | undefined;
    createdById?: string | undefined;
    notes?: string | undefined;
    amount?: number | undefined;
    description?: string | undefined;
    shiftId?: string | undefined;
    title?: string | undefined;
    expenseDate?: Date | undefined;
    supplierId?: string | undefined;
    purchaseOrderId?: string | undefined;
    attachmentUrls?: string[] | undefined;
}, {
    category?: "DAMAGE" | "RENT" | "ELECTRICITY" | "INTERNET" | "SALARY" | "MAINTENANCE" | "LOSS" | "TRANSPORT" | "OTHER" | undefined;
    createdById?: string | undefined;
    notes?: string | undefined;
    amount?: number | undefined;
    description?: string | undefined;
    shiftId?: string | undefined;
    title?: string | undefined;
    expenseDate?: string | Date | undefined;
    supplierId?: string | undefined;
    purchaseOrderId?: string | undefined;
    attachmentUrls?: string[] | undefined;
}>;
export type UpdateExpenseDto = z.infer<typeof updateExpenseSchema>;
/**
 * Mark as Paid Schema
 */
export declare const markAsPaidSchema: z.ZodObject<{
    receiptNumber: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    notes?: string | undefined;
    receiptNumber?: string | undefined;
}, {
    notes?: string | undefined;
    receiptNumber?: string | undefined;
}>;
export type MarkAsPaidDto = z.infer<typeof markAsPaidSchema>;
/**
 * Cancel Expense Schema
 */
export declare const cancelExpenseSchema: z.ZodObject<{
    reason: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    reason: string;
    notes?: string | undefined;
}, {
    reason: string;
    notes?: string | undefined;
}>;
export type CancelExpenseDto = z.infer<typeof cancelExpenseSchema>;
/**
 * Query Schema
 */
export declare const querySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodDefault<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: "asc" | "desc";
}, {
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
export type QueryDto = z.infer<typeof querySchema>;
/**
 * Date Range Schema
 */
export declare const dateRangeSchema: z.ZodEffects<z.ZodObject<{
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
export type DateRangeDto = z.infer<typeof dateRangeSchema>;
//# sourceMappingURL=expense.dto.d.ts.map