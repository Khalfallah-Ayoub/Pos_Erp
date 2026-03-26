import { z } from 'zod';
export declare const createPurchaseOrderItemSchema: z.ZodObject<{
    productId: z.ZodString;
    quantity: z.ZodNumber;
    unitCost: z.ZodNumber;
    expiryDate: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    quantity: number;
    productId: string;
    unitCost: number;
    expiryDate?: Date | undefined;
}, {
    quantity: number;
    productId: string;
    unitCost: number;
    expiryDate?: Date | undefined;
}>;
export declare const createPurchaseOrderSchema: z.ZodObject<{
    orderNumber: z.ZodString;
    supplierId: z.ZodString;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        quantity: z.ZodNumber;
        unitCost: z.ZodNumber;
        expiryDate: z.ZodOptional<z.ZodDate>;
    }, "strip", z.ZodTypeAny, {
        quantity: number;
        productId: string;
        unitCost: number;
        expiryDate?: Date | undefined;
    }, {
        quantity: number;
        productId: string;
        unitCost: number;
        expiryDate?: Date | undefined;
    }>, "many">;
    discountAmount: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    taxAmount: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    expectedAt: z.ZodOptional<z.ZodDate>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    discountAmount: number;
    taxAmount: number;
    items: {
        quantity: number;
        productId: string;
        unitCost: number;
        expiryDate?: Date | undefined;
    }[];
    supplierId: string;
    orderNumber: string;
    notes?: string | undefined;
    expectedAt?: Date | undefined;
}, {
    items: {
        quantity: number;
        productId: string;
        unitCost: number;
        expiryDate?: Date | undefined;
    }[];
    supplierId: string;
    orderNumber: string;
    notes?: string | undefined;
    discountAmount?: number | undefined;
    taxAmount?: number | undefined;
    expectedAt?: Date | undefined;
}>;
export type CreatePurchaseOrderDto = z.infer<typeof createPurchaseOrderSchema>;
export type CreatePurchaseOrderItemDto = z.infer<typeof createPurchaseOrderItemSchema>;
export declare const updatePurchaseOrderSchema: z.ZodObject<{
    discountAmount: z.ZodOptional<z.ZodNumber>;
    taxAmount: z.ZodOptional<z.ZodNumber>;
    expectedAt: z.ZodOptional<z.ZodDate>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    notes?: string | undefined;
    discountAmount?: number | undefined;
    taxAmount?: number | undefined;
    expectedAt?: Date | undefined;
}, {
    notes?: string | undefined;
    discountAmount?: number | undefined;
    taxAmount?: number | undefined;
    expectedAt?: Date | undefined;
}>;
export type UpdatePurchaseOrderDto = z.infer<typeof updatePurchaseOrderSchema>;
export declare const addItemSchema: z.ZodObject<{
    productId: z.ZodString;
    quantity: z.ZodNumber;
    unitCost: z.ZodNumber;
    expiryDate: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    quantity: number;
    productId: string;
    unitCost: number;
    expiryDate?: Date | undefined;
}, {
    quantity: number;
    productId: string;
    unitCost: number;
    expiryDate?: Date | undefined;
}>;
export type AddItemDto = z.infer<typeof addItemSchema>;
export declare const updateItemSchema: z.ZodObject<{
    quantity: z.ZodOptional<z.ZodNumber>;
    unitCost: z.ZodOptional<z.ZodNumber>;
    expiryDate: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    quantity?: number | undefined;
    unitCost?: number | undefined;
    expiryDate?: Date | undefined;
}, {
    quantity?: number | undefined;
    unitCost?: number | undefined;
    expiryDate?: Date | undefined;
}>;
export type UpdateItemDto = z.infer<typeof updateItemSchema>;
export declare const recordPaymentSchema: z.ZodObject<{
    amount: z.ZodNumber;
    method: z.ZodEnum<["CASH", "DEFERRED", "MIXED", "CARD", "TRANSFER"]>;
    reference: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
    receivedById: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    amount: number;
    method: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD";
    notes?: string | undefined;
    reference?: string | undefined;
    receivedById?: string | undefined;
}, {
    amount: number;
    method: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD";
    notes?: string | undefined;
    reference?: string | undefined;
    receivedById?: string | undefined;
}>;
export type RecordPaymentDto = z.infer<typeof recordPaymentSchema>;
export declare const receiveItemsSchema: z.ZodObject<{
    receivedQuantity: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    receivedQuantity: number;
}, {
    receivedQuantity: number;
}>;
export type ReceiveItemsDto = z.infer<typeof receiveItemsSchema>;
export declare const queryOptionsSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    limit: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodOptional<z.ZodEnum<["asc", "desc"]>>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortOrder: "asc" | "desc";
    sortBy?: string | undefined;
}, {
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
export type QueryOptionsDto = z.infer<typeof queryOptionsSchema>;
//# sourceMappingURL=purchase.dto.d.ts.map