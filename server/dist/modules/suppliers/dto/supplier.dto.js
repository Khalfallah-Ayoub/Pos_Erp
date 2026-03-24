"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.balanceOperationSchema = exports.supplierQuerySchema = exports.updateSupplierSchema = exports.createSupplierSchema = void 0;
const zod_1 = require("zod");
/**
 * Create Supplier Schema
 * Validates input data for creating a new supplier
 */
exports.createSupplierSchema = zod_1.z.object({
    name: zod_1.z
        .string({ required_error: 'اسم المورد مطلوب' })
        .min(2, 'اسم المورد يجب أن يكون على الأقل حرفين')
        .max(100, 'اسم المورد يجب أن لا يتجاوز 100 حرف'),
    phone: zod_1.z
        .string()
        .regex(/^[+]?[\d\s-]{8,20}$/, 'رقم الهاتف غير صالح')
        .nullish(),
    email: zod_1.z
        .string()
        .email('البريد الإلكتروني غير صالح')
        .max(100, 'البريد الإلكتروني يجب أن لا يتجاوز 100 حرف')
        .nullish(),
    address: zod_1.z
        .string()
        .max(500, 'العنوان يجب أن لا يتجاوز 500 حرف')
        .nullish(),
    taxNumber: zod_1.z
        .string()
        .max(50, 'الرقم الضريبي يجب أن لا يتجاوز 50 حرف')
        .nullish(),
    notes: zod_1.z
        .string()
        .max(1000, 'الملاحظات يجب أن لا تتجاوز 1000 حرف')
        .nullish(),
});
/**
 * Update Supplier Schema
 * All fields are optional for partial updates
 */
exports.updateSupplierSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(2, 'اسم المورد يجب أن يكون على الأقل حرفين')
        .max(100, 'اسم المورد يجب أن لا يتجاوز 100 حرف')
        .optional(),
    phone: zod_1.z
        .string()
        .regex(/^[+]?[\d\s-]{8,20}$/, 'رقم الهاتف غير صالح')
        .nullish(),
    email: zod_1.z
        .string()
        .email('البريد الإلكتروني غير صالح')
        .max(100, 'البريد الإلكتروني يجب أن لا يتجاوز 100 حرف')
        .nullish(),
    address: zod_1.z
        .string()
        .max(500, 'العنوان يجب أن لا يتجاوز 500 حرف')
        .nullish(),
    taxNumber: zod_1.z
        .string()
        .max(50, 'الرقم الضريبي يجب أن لا يتجاوز 50 حرف')
        .nullish(),
    notes: zod_1.z
        .string()
        .max(1000, 'الملاحظات يجب أن لا تتجاوز 1000 حرف')
        .nullish(),
    isActive: zod_1.z.boolean().optional(),
});
/**
 * Supplier Query Schema
 * Validates pagination and filter parameters
 */
exports.supplierQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    search: zod_1.z.string().max(100).optional(),
    isActive: zod_1.z
        .enum(['true', 'false'])
        .transform((val) => val === 'true')
        .optional(),
    sortBy: zod_1.z.enum(['name', 'balance', 'createdAt']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
/**
 * Balance Operation Schema
 * Validates amount for payment/purchase operations
 */
exports.balanceOperationSchema = zod_1.z.object({
    amount: zod_1.z
        .number({ required_error: 'المبلغ مطلوب' })
        .positive('المبلغ يجب أن يكون أكبر من صفر')
        .max(9999999999.99, 'المبلغ يتجاوز الحد المسموح'),
});
//# sourceMappingURL=supplier.dto.js.map