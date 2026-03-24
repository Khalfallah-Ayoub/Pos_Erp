import { z } from 'zod';
/**
 * Create Supplier Schema
 * Validates input data for creating a new supplier
 */
export declare const createSupplierSchema: z.ZodObject<{
    name: z.ZodString;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    email: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    address: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    taxNumber: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    address?: string | null | undefined;
    taxNumber?: string | null | undefined;
    notes?: string | null | undefined;
}, {
    name: string;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    address?: string | null | undefined;
    taxNumber?: string | null | undefined;
    notes?: string | null | undefined;
}>;
/**
 * Update Supplier Schema
 * All fields are optional for partial updates
 */
export declare const updateSupplierSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    email: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    address: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    taxNumber: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    email?: string | null | undefined;
    phone?: string | null | undefined;
    name?: string | undefined;
    address?: string | null | undefined;
    taxNumber?: string | null | undefined;
    notes?: string | null | undefined;
    isActive?: boolean | undefined;
}, {
    email?: string | null | undefined;
    phone?: string | null | undefined;
    name?: string | undefined;
    address?: string | null | undefined;
    taxNumber?: string | null | undefined;
    notes?: string | null | undefined;
    isActive?: boolean | undefined;
}>;
/**
 * Supplier Query Schema
 * Validates pagination and filter parameters
 */
export declare const supplierQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "balance", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "name" | "balance";
    sortOrder: "asc" | "desc";
    search?: string | undefined;
    isActive?: boolean | undefined;
}, {
    search?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    isActive?: "true" | "false" | undefined;
    sortBy?: "createdAt" | "name" | "balance" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
/**
 * Balance Operation Schema
 * Validates amount for payment/purchase operations
 */
export declare const balanceOperationSchema: z.ZodObject<{
    amount: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    amount: number;
}, {
    amount: number;
}>;
export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
export type SupplierQueryInput = z.infer<typeof supplierQuerySchema>;
export type BalanceOperationInput = z.infer<typeof balanceOperationSchema>;
//# sourceMappingURL=supplier.dto.d.ts.map