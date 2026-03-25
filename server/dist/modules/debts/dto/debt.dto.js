"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dateRangeSchema = exports.debtQuerySchema = exports.recordPaymentSchema = exports.updateDebtSchema = exports.createDebtSchema = void 0;
const zod_1 = require("zod");
exports.createDebtSchema = zod_1.z.object({
    customerId: zod_1.z.string().uuid('معرّف العميل غير صحيح'),
    saleId: zod_1.z.string().uuid('معرّف البيعة غير صحيح').optional().nullable(),
    originalAmount: zod_1.z.number().positive('المبلغ يجب أن يكون موجباً'),
    dueDate: zod_1.z.string().or(zod_1.z.date()).optional().nullable(),
    notes: zod_1.z.string().max(500, 'الملاحظات لا تتجاوز 500 حرف').optional().nullable(),
});
exports.updateDebtSchema = zod_1.z.object({
    dueDate: zod_1.z.string().or(zod_1.z.date()).optional().nullable(),
    notes: zod_1.z.string().max(500, 'الملاحظات لا تتجاوز 500 حرف').optional().nullable(),
});
exports.recordPaymentSchema = zod_1.z.object({
    amount: zod_1.z.number().positive('مبلغ الدفعة يجب أن يكون موجباً'),
    method: zod_1.z.enum(['CASH', 'CARD', 'TRANSFER'], {
        errorMap: () => ({ message: 'طريقة الدفع غير صحيحة' }),
    }),
    notes: zod_1.z.string().max(500, 'الملاحظات لا تتجاوز 500 حرف').optional().nullable(),
    receivedById: zod_1.z.string().uuid('معرّف المستقبل غير صحيح').optional().nullable(),
});
exports.debtQuerySchema = zod_1.z.object({
    page: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).transform(val => parseInt(val, 10)).default(1),
    limit: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).transform(val => parseInt(val, 10)).default(10),
    status: zod_1.z.string().optional(),
    customerId: zod_1.z.string().optional(),
    sortBy: zod_1.z.string().default('createdAt'),
    sortOrder: zod_1.z.string().default('desc'),
    overdueOnly: zod_1.z.union([zod_1.z.string(), zod_1.z.boolean()]).transform(val => val === 'true' || val === true).default(false),
}).transform(data => ({
    page: Number.isNaN(data.page) ? 1 : Math.max(1, data.page),
    limit: Number.isNaN(data.limit) ? 10 : Math.max(1, data.limit),
    status: data.status ? data.status : undefined,
    customerId: data.customerId,
    sortBy: data.sortBy,
    sortOrder: data.sortOrder,
    overdueOnly: data.overdueOnly,
}));
exports.dateRangeSchema = zod_1.z.object({
    startDate: zod_1.z.string().or(zod_1.z.date()).optional(),
    endDate: zod_1.z.string().or(zod_1.z.date()).optional(),
    page: zod_1.z.number().int().positive().default(1),
    limit: zod_1.z.number().int().positive().default(10),
});
//# sourceMappingURL=debt.dto.js.map