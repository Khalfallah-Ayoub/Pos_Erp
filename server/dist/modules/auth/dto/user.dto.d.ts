import { z } from 'zod';
/**
 * Permission Schema
 */
export declare const permissionSchema: z.ZodObject<{
    feature: z.ZodEnum<["INSTANT_SALE", "INVENTORY", "CUSTOMERS", "REPORTS", "EMPLOYEES", "TASKS", "SETTINGS", "DELIVERY", "PRODUCTS", "DEBTS"]>;
    canView: z.ZodDefault<z.ZodBoolean>;
    canCreate: z.ZodDefault<z.ZodBoolean>;
    canEdit: z.ZodDefault<z.ZodBoolean>;
    canDelete: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
}, {
    feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
    canView?: boolean | undefined;
    canCreate?: boolean | undefined;
    canEdit?: boolean | undefined;
    canDelete?: boolean | undefined;
}>;
export type PermissionDto = z.infer<typeof permissionSchema>;
/**
 * Create User DTO with Zod Validation
 */
export declare const createUserSchema: z.ZodObject<{
    username: z.ZodString;
    password: z.ZodString;
    email: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    fullName: z.ZodString;
    role: z.ZodEnum<["ADMIN", "WORKER", "DELIVERY_SUPERVISOR"]>;
    monthlySalary: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    salaryPayDay: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    hireDate: z.ZodNullable<z.ZodOptional<z.ZodDate>>;
    permissions: z.ZodOptional<z.ZodArray<z.ZodObject<{
        feature: z.ZodEnum<["INSTANT_SALE", "INVENTORY", "CUSTOMERS", "REPORTS", "EMPLOYEES", "TASKS", "SETTINGS", "DELIVERY", "PRODUCTS", "DEBTS"]>;
        canView: z.ZodDefault<z.ZodBoolean>;
        canCreate: z.ZodDefault<z.ZodBoolean>;
        canEdit: z.ZodDefault<z.ZodBoolean>;
        canDelete: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
    }, {
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
        canView?: boolean | undefined;
        canCreate?: boolean | undefined;
        canEdit?: boolean | undefined;
        canDelete?: boolean | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    username: string;
    fullName: string;
    role: "ADMIN" | "WORKER" | "DELIVERY_SUPERVISOR";
    password: string;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    monthlySalary?: number | null | undefined;
    salaryPayDay?: number | null | undefined;
    hireDate?: Date | null | undefined;
    permissions?: {
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
    }[] | undefined;
}, {
    username: string;
    fullName: string;
    role: "ADMIN" | "WORKER" | "DELIVERY_SUPERVISOR";
    password: string;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    monthlySalary?: number | null | undefined;
    salaryPayDay?: number | null | undefined;
    hireDate?: Date | null | undefined;
    permissions?: {
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
        canView?: boolean | undefined;
        canCreate?: boolean | undefined;
        canEdit?: boolean | undefined;
        canDelete?: boolean | undefined;
    }[] | undefined;
}>;
export type CreateUserDto = z.infer<typeof createUserSchema>;
/**
 * Update User DTO
 */
export declare const updateUserSchema: z.ZodObject<{
    username: z.ZodOptional<z.ZodString>;
    email: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    fullName: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodEnum<["ADMIN", "WORKER", "DELIVERY_SUPERVISOR"]>>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "SUSPENDED"]>>;
    monthlySalary: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    salaryPayDay: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    hireDate: z.ZodNullable<z.ZodOptional<z.ZodDate>>;
}, "strip", z.ZodTypeAny, {
    username?: string | undefined;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    fullName?: string | undefined;
    role?: "ADMIN" | "WORKER" | "DELIVERY_SUPERVISOR" | undefined;
    status?: "ACTIVE" | "INACTIVE" | "SUSPENDED" | undefined;
    monthlySalary?: number | null | undefined;
    salaryPayDay?: number | null | undefined;
    hireDate?: Date | null | undefined;
}, {
    username?: string | undefined;
    email?: string | null | undefined;
    phone?: string | null | undefined;
    fullName?: string | undefined;
    role?: "ADMIN" | "WORKER" | "DELIVERY_SUPERVISOR" | undefined;
    status?: "ACTIVE" | "INACTIVE" | "SUSPENDED" | undefined;
    monthlySalary?: number | null | undefined;
    salaryPayDay?: number | null | undefined;
    hireDate?: Date | null | undefined;
}>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
/**
 * Update Permissions DTO
 */
export declare const updatePermissionsSchema: z.ZodObject<{
    permissions: z.ZodArray<z.ZodObject<{
        feature: z.ZodEnum<["INSTANT_SALE", "INVENTORY", "CUSTOMERS", "REPORTS", "EMPLOYEES", "TASKS", "SETTINGS", "DELIVERY", "PRODUCTS", "DEBTS"]>;
        canView: z.ZodDefault<z.ZodBoolean>;
        canCreate: z.ZodDefault<z.ZodBoolean>;
        canEdit: z.ZodDefault<z.ZodBoolean>;
        canDelete: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
    }, {
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
        canView?: boolean | undefined;
        canCreate?: boolean | undefined;
        canEdit?: boolean | undefined;
        canDelete?: boolean | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    permissions: {
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
    }[];
}, {
    permissions: {
        feature: "INSTANT_SALE" | "INVENTORY" | "CUSTOMERS" | "REPORTS" | "EMPLOYEES" | "TASKS" | "SETTINGS" | "DELIVERY" | "PRODUCTS" | "DEBTS";
        canView?: boolean | undefined;
        canCreate?: boolean | undefined;
        canEdit?: boolean | undefined;
        canDelete?: boolean | undefined;
    }[];
}>;
export type UpdatePermissionsDto = z.infer<typeof updatePermissionsSchema>;
/**
 * User Query DTO
 */
export declare const userQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    limit: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    role: z.ZodOptional<z.ZodEnum<["ADMIN", "WORKER", "DELIVERY_SUPERVISOR"]>>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "SUSPENDED"]>>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    search?: string | undefined;
    role?: "ADMIN" | "WORKER" | "DELIVERY_SUPERVISOR" | undefined;
    status?: "ACTIVE" | "INACTIVE" | "SUSPENDED" | undefined;
}, {
    search?: string | undefined;
    role?: "ADMIN" | "WORKER" | "DELIVERY_SUPERVISOR" | undefined;
    status?: "ACTIVE" | "INACTIVE" | "SUSPENDED" | undefined;
    page?: number | undefined;
    limit?: number | undefined;
}>;
export type UserQueryDto = z.infer<typeof userQuerySchema>;
//# sourceMappingURL=user.dto.d.ts.map