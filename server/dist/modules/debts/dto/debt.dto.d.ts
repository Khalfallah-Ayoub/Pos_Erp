import { z } from 'zod';
export declare const createDebtSchema: z.ZodObject<{
    customerId: z.ZodString;
    saleId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    originalAmount: z.ZodNumber;
    dueDate: z.ZodNullable<z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodDate]>>>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    customerId: string;
    originalAmount: number;
    notes?: string | null | undefined;
    saleId?: string | null | undefined;
    dueDate?: string | Date | null | undefined;
}, {
    customerId: string;
    originalAmount: number;
    notes?: string | null | undefined;
    saleId?: string | null | undefined;
    dueDate?: string | Date | null | undefined;
}>;
export declare const updateDebtSchema: z.ZodObject<{
    dueDate: z.ZodNullable<z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodDate]>>>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    notes?: string | null | undefined;
    dueDate?: string | Date | null | undefined;
}, {
    notes?: string | null | undefined;
    dueDate?: string | Date | null | undefined;
}>;
export declare const recordPaymentSchema: z.ZodObject<{
    amount: z.ZodNumber;
    method: z.ZodEnum<["CASH", "CARD", "TRANSFER"]>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    receivedById: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    amount: number;
    method: "TRANSFER" | "CASH" | "CARD";
    notes?: string | null | undefined;
    receivedById?: string | null | undefined;
}, {
    amount: number;
    method: "TRANSFER" | "CASH" | "CARD";
    notes?: string | null | undefined;
    receivedById?: string | null | undefined;
}>;
export declare const debtQuerySchema: z.ZodEffects<z.ZodObject<{
    page: z.ZodDefault<z.ZodEffects<z.ZodUnion<[z.ZodString, z.ZodNumber]>, number, string | number>>;
    limit: z.ZodDefault<z.ZodEffects<z.ZodUnion<[z.ZodString, z.ZodNumber]>, number, string | number>>;
    status: z.ZodOptional<z.ZodString>;
    customerId: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodString>;
    overdueOnly: z.ZodDefault<z.ZodEffects<z.ZodUnion<[z.ZodString, z.ZodBoolean]>, boolean, string | boolean>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: string;
    overdueOnly: boolean;
    status?: string | undefined;
    customerId?: string | undefined;
}, {
    status?: string | undefined;
    page?: string | number | undefined;
    limit?: string | number | undefined;
    sortBy?: string | undefined;
    sortOrder?: string | undefined;
    customerId?: string | undefined;
    overdueOnly?: string | boolean | undefined;
}>, {
    page: number;
    limit: number;
    status: any;
    customerId: string | undefined;
    sortBy: "createdAt" | "dueDate" | "remainingAmount";
    sortOrder: "asc" | "desc";
    overdueOnly: boolean;
}, {
    status?: string | undefined;
    page?: string | number | undefined;
    limit?: string | number | undefined;
    sortBy?: string | undefined;
    sortOrder?: string | undefined;
    customerId?: string | undefined;
    overdueOnly?: string | boolean | undefined;
}>;
export declare const dateRangeSchema: z.ZodObject<{
    startDate: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodDate]>>;
    endDate: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodDate]>>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    startDate?: string | Date | undefined;
    endDate?: string | Date | undefined;
}, {
    page?: number | undefined;
    limit?: number | undefined;
    startDate?: string | Date | undefined;
    endDate?: string | Date | undefined;
}>;
export type CreateDebtDto = z.infer<typeof createDebtSchema>;
export type UpdateDebtDto = z.infer<typeof updateDebtSchema>;
export type RecordPaymentDto = z.infer<typeof recordPaymentSchema>;
export type DebtQueryDto = z.infer<typeof debtQuerySchema>;
export type DateRangeDto = z.infer<typeof dateRangeSchema>;
//# sourceMappingURL=debt.dto.d.ts.map