"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryFilterSchema = exports.movementQuerySchema = exports.stockQuerySchema = exports.transferStockSchema = exports.adjustStockSchema = exports.removeStockSchema = exports.addStockSchema = void 0;
const zod_1 = require("zod");
// ============================================================================
// Stock Operations Schemas
// ============================================================================
/**
 * Add Stock - زيادة المخزون
 */
exports.addStockSchema = zod_1.z.object({
    quantity: zod_1.z.number().int().positive('الكمية يجب أن تكون رقم موجب'),
    reason: zod_1.z.string().min(5, 'السبب يجب أن يكون 5 أحرف على الأقل').max(200),
    reference: zod_1.z.string().max(100).optional(),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Remove Stock - إنقاص المخزون
 */
exports.removeStockSchema = zod_1.z.object({
    quantity: zod_1.z.number().int().positive('الكمية يجب أن تكون رقم موجب'),
    reason: zod_1.z.string().min(5, 'السبب يجب أن يكون 5 أحرف على الأقل').max(200),
    reference: zod_1.z.string().max(100).optional(),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Adjust Stock - تصحيح المخزون
 */
exports.adjustStockSchema = zod_1.z.object({
    newQuantity: zod_1.z.number().int().nonnegative('الكمية الجديدة يجب أن تكون 0 أو أكثر'),
    reason: zod_1.z.string().min(5, 'السبب يجب أن يكون 5 أحرف على الأقل').max(200),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Transfer Stock - نقل المخزون بين المنتجات
 */
exports.transferStockSchema = zod_1.z.object({
    toProductId: zod_1.z.string().uuid('معرف المنتج المقصود يجب أن يكون UUID'),
    quantity: zod_1.z.number().int().positive('الكمية يجب أن تكون رقم موجب'),
    reason: zod_1.z.string().min(5).max(200),
    notes: zod_1.z.string().max(500).optional(),
});
// ============================================================================
// Query Schemas
// ============================================================================
/**
 * Stock Balance Query - استعلام المخزون
 */
exports.stockQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    categoryId: zod_1.z.string().uuid().optional(),
    alertLevel: zod_1.z.enum(['CRITICAL', 'WARNING', 'NORMAL', 'OVERSTOCK']).optional(),
    sortBy: zod_1.z.enum(['name', 'stock', 'value', 'alertLevel']).default('name'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('asc'),
    search: zod_1.z.string().max(100).optional(),
});
/**
 * Movement Query - استعلام حركات المخزون
 */
exports.movementQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    type: zod_1.z.string().optional(),
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional(),
    sortBy: zod_1.z.enum(['createdAt', 'quantity']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
/**
 * Category Filter - تصفية حسب الفئة
 */
exports.categoryFilterSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    categoryId: zod_1.z.string().uuid(),
    sortBy: zod_1.z.enum(['name', 'stock', 'value']).default('name'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('asc'),
});
//# sourceMappingURL=stock.dto.js.map