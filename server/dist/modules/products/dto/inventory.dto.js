"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transferStockSchema = exports.stockMovementQuerySchema = exports.inventoryOperationSchema = void 0;
const zod_1 = require("zod");
/**
 * Inventory Operation Schema (Add/Remove/Adjust)
 */
exports.inventoryOperationSchema = zod_1.z.object({
    quantity: zod_1.z
        .number()
        .int()
        .refine((val) => val !== 0, 'الكمية يجب أن تكون ليست صفر'),
    reason: zod_1.z
        .string({ required_error: 'السبب مطلوب' })
        .min(2, 'السبب يجب أن يكون على الأقل حرفين')
        .max(200, 'السبب يجب أن لا يتجاوز 200 حرف'),
    reference: zod_1.z
        .string()
        .max(100, 'المرجع يجب أن لا يتجاوز 100 حرف')
        .optional(),
    notes: zod_1.z
        .string()
        .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
        .optional(),
});
/**
 * Stock Movement Query Schema
 */
exports.stockMovementQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    type: zod_1.z.enum(['PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'TRANSFER']).optional(),
    sortBy: zod_1.z.enum(['createdAt', 'quantity']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
/**
 * Transfer Stock Schema
 */
exports.transferStockSchema = zod_1.z.object({
    fromProductId: zod_1.z.string().uuid('معرف المنتج الأصلي غير صحيح'),
    toProductId: zod_1.z.string().uuid('معرف المنتج الهدف غير صحيح'),
    quantity: zod_1.z
        .number()
        .int()
        .positive('الكمية يجب أن تكون موجبة'),
    reason: zod_1.z
        .string()
        .min(2)
        .max(200),
}).refine((data) => data.fromProductId !== data.toProductId, {
    message: 'لا يمكن تحويل المخزون للمنتج نفسه',
    path: ['toProductId'],
});
//# sourceMappingURL=inventory.dto.js.map