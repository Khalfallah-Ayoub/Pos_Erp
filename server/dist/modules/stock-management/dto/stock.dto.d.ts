import { z } from 'zod';
/**
 * Add Stock - زيادة المخزون
 */
export declare const addStockSchema: z.ZodObject<{
    quantity: z.ZodNumber;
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
export type AddStockDto = z.infer<typeof addStockSchema>;
/**
 * Remove Stock - إنقاص المخزون
 */
export declare const removeStockSchema: z.ZodObject<{
    quantity: z.ZodNumber;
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
export type RemoveStockDto = z.infer<typeof removeStockSchema>;
/**
 * Adjust Stock - تصحيح المخزون
 */
export declare const adjustStockSchema: z.ZodObject<{
    newQuantity: z.ZodNumber;
    reason: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    reason: string;
    newQuantity: number;
    notes?: string | undefined;
}, {
    reason: string;
    newQuantity: number;
    notes?: string | undefined;
}>;
export type AdjustStockDto = z.infer<typeof adjustStockSchema>;
/**
 * Transfer Stock - نقل المخزون بين المنتجات
 */
export declare const transferStockSchema: z.ZodObject<{
    toProductId: z.ZodString;
    quantity: z.ZodNumber;
    reason: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    quantity: number;
    reason: string;
    toProductId: string;
    notes?: string | undefined;
}, {
    quantity: number;
    reason: string;
    toProductId: string;
    notes?: string | undefined;
}>;
export type TransferStockDto = z.infer<typeof transferStockSchema>;
/**
 * Stock Balance Query - استعلام المخزون
 */
export declare const stockQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    categoryId: z.ZodOptional<z.ZodString>;
    alertLevel: z.ZodOptional<z.ZodEnum<["CRITICAL", "WARNING", "NORMAL", "OVERSTOCK"]>>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "stock", "value", "alertLevel"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "name" | "value" | "stock" | "alertLevel";
    sortOrder: "asc" | "desc";
    search?: string | undefined;
    categoryId?: string | undefined;
    alertLevel?: "CRITICAL" | "WARNING" | "NORMAL" | "OVERSTOCK" | undefined;
}, {
    search?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "name" | "value" | "stock" | "alertLevel" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    categoryId?: string | undefined;
    alertLevel?: "CRITICAL" | "WARNING" | "NORMAL" | "OVERSTOCK" | undefined;
}>;
export type StockQueryDto = z.infer<typeof stockQuerySchema>;
/**
 * Movement Query - استعلام حركات المخزون
 */
export declare const movementQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    type: z.ZodOptional<z.ZodString>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "quantity"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "quantity";
    sortOrder: "asc" | "desc";
    type?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    type?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "createdAt" | "quantity" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}>;
export type MovementQueryDto = z.infer<typeof movementQuerySchema>;
/**
 * Category Filter - تصفية حسب الفئة
 */
export declare const categoryFilterSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    categoryId: z.ZodString;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "stock", "value"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "name" | "value" | "stock";
    sortOrder: "asc" | "desc";
    categoryId: string;
}, {
    categoryId: string;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "name" | "value" | "stock" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
export type CategoryFilterDto = z.infer<typeof categoryFilterSchema>;
//# sourceMappingURL=stock.dto.d.ts.map