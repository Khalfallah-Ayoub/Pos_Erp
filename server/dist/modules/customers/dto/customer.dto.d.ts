import { z } from 'zod';
/**
 * Create customer validation schema
 * Validates: name, phone, email, address, location, credit limit
 */
export declare const createCustomerSchema: z.ZodObject<{
    name: z.ZodString;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    email: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    address: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
    locationNote: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    creditLimit: z.ZodOptional<z.ZodNumber>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    address?: string | null | undefined;
    notes?: string | null | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | null | undefined;
    creditLimit?: number | undefined;
}, {
    name: string;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    address?: string | null | undefined;
    notes?: string | null | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | null | undefined;
    creditLimit?: number | undefined;
}>;
/**
 * Update customer validation schema
 * All fields are optional for partial updates
 */
export declare const updateCustomerSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    email: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    address: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    latitude: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    longitude: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    locationNote: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    creditLimit: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    notes: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
}, "strip", z.ZodTypeAny, {
    email?: string | null | undefined;
    phone?: string | null | undefined;
    name?: string | undefined;
    address?: string | null | undefined;
    notes?: string | null | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | null | undefined;
    creditLimit?: number | undefined;
}, {
    email?: string | null | undefined;
    phone?: string | null | undefined;
    name?: string | undefined;
    address?: string | null | undefined;
    notes?: string | null | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | null | undefined;
    creditLimit?: number | undefined;
}>;
/**
 * Update credit limit validation
 */
export declare const updateCreditLimitSchema: z.ZodObject<{
    creditLimit: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    creditLimit: number;
}, {
    creditLimit: number;
}>;
/**
 * Query filters validation
 */
export declare const customerQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "totalPurchases", "totalDebt", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    withDebt: z.ZodDefault<z.ZodBoolean>;
    highValue: z.ZodDefault<z.ZodBoolean>;
    creditExceeded: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "name" | "totalPurchases" | "totalDebt";
    sortOrder: "asc" | "desc";
    withDebt: boolean;
    highValue: boolean;
    creditExceeded: boolean;
    search?: string | undefined;
}, {
    search?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "createdAt" | "name" | "totalPurchases" | "totalDebt" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    withDebt?: boolean | undefined;
    highValue?: boolean | undefined;
    creditExceeded?: boolean | undefined;
}>;
/**
 * Search query validation
 */
export declare const customerSearchSchema: z.ZodObject<{
    q: z.ZodString;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    q: string;
}, {
    q: string;
    limit?: number | undefined;
}>;
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type UpdateCreditLimitInput = z.infer<typeof updateCreditLimitSchema>;
export type CustomerQueryInput = z.infer<typeof customerQuerySchema>;
export type CustomerSearchInput = z.infer<typeof customerSearchSchema>;
//# sourceMappingURL=customer.dto.d.ts.map