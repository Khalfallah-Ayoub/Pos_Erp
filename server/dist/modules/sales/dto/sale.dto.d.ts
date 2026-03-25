import { z } from 'zod';
/**
 * Create sale validation schema
 */
export declare const createSaleSchema: z.ZodObject<{
    customerId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sellerId: z.ZodString;
    shiftId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        quantity: z.ZodNumber;
        unitPrice: z.ZodNumber;
        discount: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        quantity: number;
        productId: string;
        unitPrice: number;
        discount?: number | undefined;
    }, {
        quantity: number;
        productId: string;
        unitPrice: number;
        discount?: number | undefined;
    }>, "many">;
    discountAmount: z.ZodDefault<z.ZodNumber>;
    discountPercent: z.ZodOptional<z.ZodNumber>;
    taxAmount: z.ZodDefault<z.ZodNumber>;
    paymentMethod: z.ZodEnum<["CASH", "DEFERRED", "MIXED", "CARD", "TRANSFER"]>;
    paidAmount: z.ZodNumber;
    needsDelivery: z.ZodDefault<z.ZodBoolean>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    sellerId: string;
    discountAmount: number;
    taxAmount: number;
    paymentMethod: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD";
    paidAmount: number;
    needsDelivery: boolean;
    items: {
        quantity: number;
        productId: string;
        unitPrice: number;
        discount?: number | undefined;
    }[];
    notes?: string | null | undefined;
    customerId?: string | null | undefined;
    shiftId?: string | null | undefined;
    discountPercent?: number | undefined;
}, {
    sellerId: string;
    paymentMethod: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD";
    paidAmount: number;
    items: {
        quantity: number;
        productId: string;
        unitPrice: number;
        discount?: number | undefined;
    }[];
    notes?: string | null | undefined;
    customerId?: string | null | undefined;
    shiftId?: string | null | undefined;
    discountAmount?: number | undefined;
    discountPercent?: number | undefined;
    taxAmount?: number | undefined;
    needsDelivery?: boolean | undefined;
}>;
/**
 * Update sale validation schema (notes only)
 */
export declare const updateSaleSchema: z.ZodObject<{
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    notes?: string | null | undefined;
}, {
    notes?: string | null | undefined;
}>;
/**
 * Record payment validation schema
 */
export declare const recordPaymentSchema: z.ZodObject<{
    amount: z.ZodNumber;
    paymentMethod: z.ZodEnum<["CASH", "CARD", "TRANSFER"]>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    amount: number;
    paymentMethod: "TRANSFER" | "CASH" | "CARD";
    notes?: string | null | undefined;
}, {
    amount: number;
    paymentMethod: "TRANSFER" | "CASH" | "CARD";
    notes?: string | null | undefined;
}>;
/**
 * Sale query filters validation
 */
export declare const saleQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "COMPLETED", "CANCELLED", "REFUNDED"]>>;
    paymentMethod: z.ZodOptional<z.ZodEnum<["CASH", "DEFERRED", "MIXED", "CARD", "TRANSFER"]>>;
    customerId: z.ZodOptional<z.ZodString>;
    sellerId: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "total", "invoiceNumber"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "total" | "invoiceNumber";
    sortOrder: "asc" | "desc";
    status?: "PENDING" | "COMPLETED" | "CANCELLED" | "REFUNDED" | undefined;
    customerId?: string | undefined;
    sellerId?: string | undefined;
    paymentMethod?: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD" | undefined;
}, {
    status?: "PENDING" | "COMPLETED" | "CANCELLED" | "REFUNDED" | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "createdAt" | "total" | "invoiceNumber" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    customerId?: string | undefined;
    sellerId?: string | undefined;
    paymentMethod?: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD" | undefined;
}>;
/**
 * Date range query validation
 */
export declare const saleByDateRangeSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    startDate: z.ZodString;
    endDate: z.ZodString;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "total"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "total";
    sortOrder: "asc" | "desc";
    startDate: string;
    endDate: string;
}, {
    startDate: string;
    endDate: string;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "createdAt" | "total" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
/**
 * Search validation
 */
export declare const saleSearchSchema: z.ZodObject<{
    q: z.ZodString;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    q: string;
}, {
    q: string;
    limit?: number | undefined;
}>;
export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type UpdateSaleInput = z.infer<typeof updateSaleSchema>;
export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
export type SaleQueryInput = z.infer<typeof saleQuerySchema>;
export type SaleByDateRangeInput = z.infer<typeof saleByDateRangeSchema>;
export type SaleSearchInput = z.infer<typeof saleSearchSchema>;
//# sourceMappingURL=sale.dto.d.ts.map