"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.customerSearchSchema = exports.customerQuerySchema = exports.updateCreditLimitSchema = exports.updateCustomerSchema = exports.createCustomerSchema = void 0;
const zod_1 = require("zod");
// Validation constants
const PHONE_REGEX = /^\+?[0-9]{9,15}$/;
/**
 * Create customer validation schema
 * Validates: name, phone, email, address, location, credit limit
 */
exports.createCustomerSchema = zod_1.z.object({
    name: zod_1.z
        .string({ required_error: 'اسم العميل مطلوب' })
        .min(2, 'اسم العميل يجب أن يكون على الأقل 2 أحرف')
        .max(100, 'اسم العميل يجب أن لا يتجاوز 100 حرف'),
    phone: zod_1.z
        .string()
        .regex(PHONE_REGEX, 'رقم الهاتف غير صحيح')
        .optional()
        .nullable(),
    email: zod_1.z
        .string()
        .email('البريد الإلكتروني غير صحيح')
        .optional()
        .nullable(),
    address: zod_1.z
        .string()
        .max(300, 'العنوان يجب أن لا يتجاوز 300 حرف')
        .optional()
        .nullable(),
    latitude: zod_1.z.number().min(-90).max(90, 'خط عرض غير صحيح').optional(),
    longitude: zod_1.z.number().min(-180).max(180, 'خط طول غير صحيح').optional(),
    locationNote: zod_1.z
        .string()
        .max(200, 'ملاحظة الموقع يجب أن لا تتجاوز 200 حرف')
        .optional()
        .nullable(),
    creditLimit: zod_1.z
        .number({ message: 'حد الائتمان يجب أن يكون رقماً' })
        .positive('حد الائتمان يجب أن يكون أكبر من صفر')
        .optional(),
    notes: zod_1.z
        .string()
        .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
        .optional()
        .nullable(),
});
/**
 * Update customer validation schema
 * All fields are optional for partial updates
 */
exports.updateCustomerSchema = exports.createCustomerSchema.partial();
/**
 * Update credit limit validation
 */
exports.updateCreditLimitSchema = zod_1.z.object({
    creditLimit: zod_1.z
        .number({ message: 'حد الائتمان يجب أن يكون رقماً' })
        .positive('حد الائتمان يجب أن يكون أكبر من صفر'),
});
/**
 * Query filters validation
 */
exports.customerQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    search: zod_1.z.string().optional(),
    sortBy: zod_1.z.enum(['name', 'totalPurchases', 'totalDebt', 'createdAt']).default('name'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('asc'),
    withDebt: zod_1.z.coerce.boolean().default(false),
    highValue: zod_1.z.coerce.boolean().default(false),
    creditExceeded: zod_1.z.coerce.boolean().default(false),
});
/**
 * Search query validation
 */
exports.customerSearchSchema = zod_1.z.object({
    q: zod_1.z.string().min(1, 'كلمة البحث مطلوبة').max(100),
    limit: zod_1.z.coerce.number().int().positive().max(50).default(10),
});
//# sourceMappingURL=customer.dto.js.map