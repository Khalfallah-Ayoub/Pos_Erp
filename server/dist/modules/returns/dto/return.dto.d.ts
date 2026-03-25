import { z } from 'zod';
export declare const createReturnSchema: z.ZodObject<{
    saleId: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
    items: z.ZodArray<z.ZodObject<{
        saleItemId: z.ZodOptional<z.ZodString>;
        productId: z.ZodString;
        quantity: z.ZodNumber;
        unitRefund: z.ZodNumber;
        unitCostAtReturn: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        quantity: number;
        productId: string;
        unitRefund: number;
        unitCostAtReturn: number;
        saleItemId?: string | undefined;
    }, {
        quantity: number;
        productId: string;
        unitRefund: number;
        unitCostAtReturn: number;
        saleItemId?: string | undefined;
    }>, "atleastone">;
    discountAmount: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    restockToInventory: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    discountAmount: number;
    items: [{
        quantity: number;
        productId: string;
        unitRefund: number;
        unitCostAtReturn: number;
        saleItemId?: string | undefined;
    }, ...{
        quantity: number;
        productId: string;
        unitRefund: number;
        unitCostAtReturn: number;
        saleItemId?: string | undefined;
    }[]];
    saleId: string;
    restockToInventory: boolean;
    notes?: string | undefined;
    reason?: string | undefined;
}, {
    items: [{
        quantity: number;
        productId: string;
        unitRefund: number;
        unitCostAtReturn: number;
        saleItemId?: string | undefined;
    }, ...{
        quantity: number;
        productId: string;
        unitRefund: number;
        unitCostAtReturn: number;
        saleItemId?: string | undefined;
    }[]];
    saleId: string;
    notes?: string | undefined;
    reason?: string | undefined;
    discountAmount?: number | undefined;
    restockToInventory?: boolean | undefined;
}>;
export type CreateReturnDto = z.infer<typeof createReturnSchema>;
export declare const updateReturnSchema: z.ZodObject<{
    reason: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    notes?: string | undefined;
    reason?: string | undefined;
}, {
    notes?: string | undefined;
    reason?: string | undefined;
}>;
export type UpdateReturnDto = z.infer<typeof updateReturnSchema>;
export declare const approveReturnSchema: z.ZodObject<{
    refundMethod: z.ZodEnum<["CASH", "STORE_CREDIT", "EXCHANGE", "TRANSFER"]>;
    processedById: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    processedById: string;
    refundMethod: "TRANSFER" | "CASH" | "STORE_CREDIT" | "EXCHANGE";
    notes?: string | undefined;
}, {
    processedById: string;
    refundMethod: "TRANSFER" | "CASH" | "STORE_CREDIT" | "EXCHANGE";
    notes?: string | undefined;
}>;
export type ApproveReturnDto = z.infer<typeof approveReturnSchema>;
export declare const rejectReturnSchema: z.ZodObject<{
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    reason: string;
}, {
    reason: string;
}>;
export type RejectReturnDto = z.infer<typeof rejectReturnSchema>;
export declare const processRefundSchema: z.ZodObject<{
    refundMethod: z.ZodEnum<["CASH", "STORE_CREDIT", "EXCHANGE", "TRANSFER"]>;
}, "strip", z.ZodTypeAny, {
    refundMethod: "TRANSFER" | "CASH" | "STORE_CREDIT" | "EXCHANGE";
}, {
    refundMethod: "TRANSFER" | "CASH" | "STORE_CREDIT" | "EXCHANGE";
}>;
export type ProcessRefundDto = z.infer<typeof processRefundSchema>;
export declare const returnQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodOptional<z.ZodEffects<z.ZodUnion<[z.ZodString, z.ZodNumber]>, number, string | number>>>;
    limit: z.ZodDefault<z.ZodOptional<z.ZodEffects<z.ZodUnion<[z.ZodString, z.ZodNumber]>, number, string | number>>>;
    status: z.ZodOptional<z.ZodString>;
    customerId: z.ZodOptional<z.ZodString>;
    saleId: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodOptional<z.ZodEnum<["createdAt", "totalRefund", "returnNumber"]>>;
    sortOrder: z.ZodOptional<z.ZodEnum<["asc", "desc"]>>;
    startDate: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodDate]>>;
    endDate: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodDate]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    status?: string | undefined;
    sortBy?: "createdAt" | "returnNumber" | "totalRefund" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    startDate?: string | Date | undefined;
    endDate?: string | Date | undefined;
    customerId?: string | undefined;
    saleId?: string | undefined;
}, {
    status?: string | undefined;
    page?: string | number | undefined;
    limit?: string | number | undefined;
    sortBy?: "createdAt" | "returnNumber" | "totalRefund" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    startDate?: string | Date | undefined;
    endDate?: string | Date | undefined;
    customerId?: string | undefined;
    saleId?: string | undefined;
}>;
export type ReturnQueryDto = z.infer<typeof returnQuerySchema>;
//# sourceMappingURL=return.dto.d.ts.map