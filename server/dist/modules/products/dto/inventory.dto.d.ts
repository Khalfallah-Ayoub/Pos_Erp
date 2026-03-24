import { z } from 'zod';
/**
 * Inventory Operation Schema (Add/Remove/Adjust)
 */
export declare const inventoryOperationSchema: z.ZodObject<{
    quantity: z.ZodEffects<z.ZodNumber, number, number>;
    reason: z.ZodString;
    reference: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    quantity: number;
    reason: string;
    notes?: string | undefined;
    reference?: string | undefined;
}, {
    quantity: number;
    reason: string;
    notes?: string | undefined;
    reference?: string | undefined;
}>;
/**
 * Stock Movement Query Schema
 */
export declare const stockMovementQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    type: z.ZodOptional<z.ZodEnum<["PURCHASE", "SALE", "RETURN", "ADJUSTMENT", "DAMAGE", "TRANSFER"]>>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "quantity"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "quantity";
    sortOrder: "asc" | "desc";
    type?: "PURCHASE" | "SALE" | "RETURN" | "ADJUSTMENT" | "DAMAGE" | "TRANSFER" | undefined;
}, {
    type?: "PURCHASE" | "SALE" | "RETURN" | "ADJUSTMENT" | "DAMAGE" | "TRANSFER" | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "createdAt" | "quantity" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
/**
 * Transfer Stock Schema
 */
export declare const transferStockSchema: z.ZodEffects<z.ZodObject<{
    fromProductId: z.ZodString;
    toProductId: z.ZodString;
    quantity: z.ZodNumber;
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    quantity: number;
    reason: string;
    fromProductId: string;
    toProductId: string;
}, {
    quantity: number;
    reason: string;
    fromProductId: string;
    toProductId: string;
}>, {
    quantity: number;
    reason: string;
    fromProductId: string;
    toProductId: string;
}, {
    quantity: number;
    reason: string;
    fromProductId: string;
    toProductId: string;
}>;
export type InventoryOperationInput = z.infer<typeof inventoryOperationSchema>;
export type StockMovementQueryInput = z.infer<typeof stockMovementQuerySchema>;
export type TransferStockInput = z.infer<typeof transferStockSchema>;
//# sourceMappingURL=inventory.dto.d.ts.map