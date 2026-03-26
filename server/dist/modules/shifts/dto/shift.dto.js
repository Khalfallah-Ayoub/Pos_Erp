"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dateRangeShiftSchema = exports.queryShiftSchema = exports.reopenShiftSchema = exports.reconcileShiftSchema = exports.closeShiftSchema = exports.openShiftSchema = void 0;
const zod_1 = require("zod");
/**
 * Open Shift Validation Schema
 */
exports.openShiftSchema = zod_1.z.object({
    openingCash: zod_1.z.number()
        .positive('الرصيد الافتتاحي يجب أن يكون أكبر من صفر')
        .max(1000000, 'الرصيد الافتتاحي أعلى من الحد المسموح'),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Close Shift Validation Schema
 */
exports.closeShiftSchema = zod_1.z.object({
    actualCash: zod_1.z.number()
        .nonnegative('الرصيد الفعلي لا يمكن أن يكون سالب'),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Reconcile Shift Validation Schema
 */
exports.reconcileShiftSchema = zod_1.z.object({
    approvalNotes: zod_1.z.string().max(500).optional(),
    adjustmentReason: zod_1.z.string().max(500).optional(),
});
/**
 * Reopen Shift Validation Schema
 */
exports.reopenShiftSchema = zod_1.z.object({
    reason: zod_1.z.string()
        .min(5, 'السبب يجب أن يكون على الأقل 5 أحرف')
        .max(500, 'السبب يجب ألا يتجاوز 500 حرف'),
});
/**
 * Query Parameters Validation Schema
 */
exports.queryShiftSchema = zod_1.z.object({
    page: zod_1.z.number().int().positive().default(1),
    limit: zod_1.z.number().int().positive().max(100).default(10),
    status: zod_1.z.enum(['OPEN', 'CLOSED', 'RECONCILED']).optional(),
    date: zod_1.z.union([zod_1.z.date(), zod_1.z.string()])
        .transform(val => typeof val === 'string' ? new Date(val) : val)
        .optional(),
    startDate: zod_1.z.union([zod_1.z.date(), zod_1.z.string()])
        .transform(val => typeof val === 'string' ? new Date(val) : val)
        .optional(),
    endDate: zod_1.z.union([zod_1.z.date(), zod_1.z.string()])
        .transform(val => typeof val === 'string' ? new Date(val) : val)
        .optional(),
    userId: zod_1.z.string().optional(),
    sortBy: zod_1.z.string().default('openedAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
/**
 * Date Range Shift Query
 */
exports.dateRangeShiftSchema = zod_1.z.object({
    startDate: zod_1.z.union([zod_1.z.date(), zod_1.z.string().datetime()])
        .transform(val => typeof val === 'string' ? new Date(val) : val),
    endDate: zod_1.z.union([zod_1.z.date(), zod_1.z.string().datetime()])
        .transform(val => typeof val === 'string' ? new Date(val) : val),
    page: zod_1.z.number().int().positive().default(1),
    limit: zod_1.z.number().int().positive().max(100).default(10),
}).refine(data => data.startDate < data.endDate, {
    message: 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية',
    path: ['startDate'],
});
//# sourceMappingURL=shift.dto.js.map