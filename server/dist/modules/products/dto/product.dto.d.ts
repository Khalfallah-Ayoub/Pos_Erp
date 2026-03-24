import { z } from 'zod';
/**
 * Create Product Schema
 */
export declare const createProductSchema: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodString;
    preferredSupplierId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    costPrice: z.ZodNumber;
    sellingPrice: z.ZodNumber;
    wholesalePrice: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    currentStock: z.ZodDefault<z.ZodNumber>;
    minStock: z.ZodDefault<z.ZodNumber>;
    maxStock: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    unit: z.ZodDefault<z.ZodString>;
    barcode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    code: string;
    costPrice: number;
    sellingPrice: number;
    currentStock: number;
    categoryId: string;
    minStock: number;
    unit: string;
    description?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    maxStock?: number | null | undefined;
    barcode?: string | null | undefined;
}, {
    name: string;
    code: string;
    costPrice: number;
    sellingPrice: number;
    categoryId: string;
    currentStock?: number | undefined;
    description?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    minStock?: number | undefined;
    maxStock?: number | null | undefined;
    unit?: string | undefined;
    barcode?: string | null | undefined;
}>, {
    name: string;
    code: string;
    costPrice: number;
    sellingPrice: number;
    currentStock: number;
    categoryId: string;
    minStock: number;
    unit: string;
    description?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    maxStock?: number | null | undefined;
    barcode?: string | null | undefined;
}, {
    name: string;
    code: string;
    costPrice: number;
    sellingPrice: number;
    categoryId: string;
    currentStock?: number | undefined;
    description?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    minStock?: number | undefined;
    maxStock?: number | null | undefined;
    unit?: string | undefined;
    barcode?: string | null | undefined;
}>, {
    name: string;
    code: string;
    costPrice: number;
    sellingPrice: number;
    currentStock: number;
    categoryId: string;
    minStock: number;
    unit: string;
    description?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    maxStock?: number | null | undefined;
    barcode?: string | null | undefined;
}, {
    name: string;
    code: string;
    costPrice: number;
    sellingPrice: number;
    categoryId: string;
    currentStock?: number | undefined;
    description?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    minStock?: number | undefined;
    maxStock?: number | null | undefined;
    unit?: string | undefined;
    barcode?: string | null | undefined;
}>;
/**
 * Update Product Schema
 */
export declare const updateProductSchema: z.ZodEffects<z.ZodObject<{
    code: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    preferredSupplierId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    costPrice: z.ZodOptional<z.ZodNumber>;
    sellingPrice: z.ZodOptional<z.ZodNumber>;
    wholesalePrice: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    minStock: z.ZodOptional<z.ZodNumber>;
    maxStock: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    unit: z.ZodOptional<z.ZodString>;
    barcode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    code?: string | undefined;
    isActive?: boolean | undefined;
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    description?: string | undefined;
    categoryId?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    minStock?: number | undefined;
    maxStock?: number | null | undefined;
    unit?: string | undefined;
    barcode?: string | null | undefined;
}, {
    name?: string | undefined;
    code?: string | undefined;
    isActive?: boolean | undefined;
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    description?: string | undefined;
    categoryId?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    minStock?: number | undefined;
    maxStock?: number | null | undefined;
    unit?: string | undefined;
    barcode?: string | null | undefined;
}>, {
    name?: string | undefined;
    code?: string | undefined;
    isActive?: boolean | undefined;
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    description?: string | undefined;
    categoryId?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    minStock?: number | undefined;
    maxStock?: number | null | undefined;
    unit?: string | undefined;
    barcode?: string | null | undefined;
}, {
    name?: string | undefined;
    code?: string | undefined;
    isActive?: boolean | undefined;
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    description?: string | undefined;
    categoryId?: string | undefined;
    preferredSupplierId?: string | null | undefined;
    wholesalePrice?: number | null | undefined;
    minStock?: number | undefined;
    maxStock?: number | null | undefined;
    unit?: string | undefined;
    barcode?: string | null | undefined;
}>;
/**
 * Product Query Schema
 */
export declare const productQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
    inStock: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
    lowStock: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "costPrice", "sellingPrice", "currentStock", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "name" | "costPrice" | "sellingPrice" | "currentStock";
    sortOrder: "asc" | "desc";
    search?: string | undefined;
    isActive?: boolean | undefined;
    categoryId?: string | undefined;
    inStock?: boolean | undefined;
    lowStock?: boolean | undefined;
}, {
    search?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    isActive?: "true" | "false" | undefined;
    sortBy?: "createdAt" | "name" | "costPrice" | "sellingPrice" | "currentStock" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    categoryId?: string | undefined;
    inStock?: "true" | "false" | undefined;
    lowStock?: "true" | "false" | undefined;
}>;
/**
 * Update Price Schema
 */
export declare const updatePriceSchema: z.ZodEffects<z.ZodObject<{
    costPrice: z.ZodOptional<z.ZodNumber>;
    sellingPrice: z.ZodOptional<z.ZodNumber>;
    wholesalePrice: z.ZodOptional<z.ZodNumber>;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    wholesalePrice?: number | undefined;
    reason?: string | undefined;
}, {
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    wholesalePrice?: number | undefined;
    reason?: string | undefined;
}>, {
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    wholesalePrice?: number | undefined;
    reason?: string | undefined;
}, {
    costPrice?: number | undefined;
    sellingPrice?: number | undefined;
    wholesalePrice?: number | undefined;
    reason?: string | undefined;
}>;
/**
 * Update Reorder Level Schema
 */
export declare const updateReorderLevelSchema: z.ZodEffects<z.ZodObject<{
    minStock: z.ZodNumber;
    maxStock: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    minStock: number;
    maxStock?: number | undefined;
}, {
    minStock: number;
    maxStock?: number | undefined;
}>, {
    minStock: number;
    maxStock?: number | undefined;
}, {
    minStock: number;
    maxStock?: number | undefined;
}>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
export type UpdatePriceInput = z.infer<typeof updatePriceSchema>;
export type UpdateReorderLevelInput = z.infer<typeof updateReorderLevelSchema>;
//# sourceMappingURL=product.dto.d.ts.map