"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dateRangeSchema = exports.querySchema = exports.cancelExpenseSchema = exports.markAsPaidSchema = exports.updateExpenseSchema = exports.createExpenseSchema = void 0;
const zod_1 = require("zod");
/**
 * Create Expense Validation Schema
 */
exports.createExpenseSchema = zod_1.z.object({
    title: zod_1.z.string().min(2).max(200),
    description: zod_1.z.string().max(1000).optional(),
    category: zod_1.z.enum(['RENT', 'ELECTRICITY', 'INTERNET', 'SALARY', 'MAINTENANCE', 'LOSS', 'DAMAGE', 'TRANSPORT', 'OTHER']),
    amount: zod_1.z.number().positive('المبلغ يجب أن يكون أكبر من صفر'),
    expenseDate: zod_1.z.union([zod_1.z.date(), zod_1.z.string().datetime()]).transform(val => typeof val === 'string' ? new Date(val) : val).optional(),
    supplierId: zod_1.z.string().uuid().optional(),
    purchaseOrderId: zod_1.z.string().uuid().optional(),
    shiftId: zod_1.z.string().uuid().optional(),
    attachmentUrls: zod_1.z.array(zod_1.z.string().url()).optional(),
    notes: zod_1.z.string().max(500).optional(),
    createdById: zod_1.z.string().uuid().optional(),
});
/**
 * Update Expense Validation Schema
 */
exports.updateExpenseSchema = exports.createExpenseSchema.partial().refine(data => {
    // إذا كان status مغيّر إلى PAID أو CANCELLED، لا يمكن تعديل المبلغ أو التاريخ
    // هذا التحقق سيتم في Service
    return true;
});
/**
 * Mark as Paid Schema
 */
exports.markAsPaidSchema = zod_1.z.object({
    receiptNumber: zod_1.z.string().optional(),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Cancel Expense Schema
 */
exports.cancelExpenseSchema = zod_1.z.object({
    reason: zod_1.z.string().min(3).max(500),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Query Schema
 */
exports.querySchema = zod_1.z.object({
    page: zod_1.z.number().int().positive().default(1),
    limit: zod_1.z.number().int().positive().max(100).default(10),
    sortBy: zod_1.z.string().default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
/**
 * Date Range Schema
 */
exports.dateRangeSchema = zod_1.z.object({
    startDate: zod_1.z.union([zod_1.z.date(), zod_1.z.string().datetime()]).transform(val => typeof val === 'string' ? new Date(val) : val),
    endDate: zod_1.z.union([zod_1.z.date(), zod_1.z.string().datetime()]).transform(val => typeof val === 'string' ? new Date(val) : val),
    page: zod_1.z.number().int().positive().default(1),
    limit: zod_1.z.number().int().positive().max(100).default(10),
}).refine(data => data.startDate < data.endDate, {
    message: 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية',
    path: ['startDate'],
});
//# sourceMappingURL=expense.dto.js.map