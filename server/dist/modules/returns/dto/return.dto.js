"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.returnQuerySchema = exports.processRefundSchema = exports.rejectReturnSchema = exports.approveReturnSchema = exports.updateReturnSchema = exports.createReturnSchema = void 0;
const zod_1 = require("zod");
// Create Return Schema
exports.createReturnSchema = zod_1.z.object({
    saleId: zod_1.z.string().uuid('Sale ID must be a valid UUID'),
    reason: zod_1.z.string().min(3).max(500).optional(),
    items: zod_1.z.array(zod_1.z.object({
        saleItemId: zod_1.z.string().uuid().optional(),
        productId: zod_1.z.string().uuid('Product ID must be a valid UUID'),
        quantity: zod_1.z.number().int().positive('Quantity must be positive'),
        unitRefund: zod_1.z.number().positive('Unit refund must be positive'),
        unitCostAtReturn: zod_1.z.number().nonnegative('Unit cost must be non-negative'),
    })).nonempty('At least one item is required'),
    discountAmount: zod_1.z.number().nonnegative('Discount must be non-negative').optional().default(0),
    restockToInventory: zod_1.z.boolean().optional().default(true),
    notes: zod_1.z.string().max(500).optional(),
});
// Update Return Schema
exports.updateReturnSchema = zod_1.z.object({
    reason: zod_1.z.string().min(3).max(500).optional(),
    notes: zod_1.z.string().max(500).optional(),
});
// Approve Return Schema
exports.approveReturnSchema = zod_1.z.object({
    refundMethod: zod_1.z.enum(['CASH', 'STORE_CREDIT', 'EXCHANGE', 'TRANSFER']),
    processedById: zod_1.z.string().uuid('User ID must be a valid UUID'),
    notes: zod_1.z.string().max(500).optional(),
});
// Reject Return Schema
exports.rejectReturnSchema = zod_1.z.object({
    reason: zod_1.z.string().min(5).max(500),
});
// Process Refund Schema
exports.processRefundSchema = zod_1.z.object({
    refundMethod: zod_1.z.enum(['CASH', 'STORE_CREDIT', 'EXCHANGE', 'TRANSFER']),
});
// Query Options
exports.returnQuerySchema = zod_1.z.object({
    page: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).transform(val => parseInt(val, 10)).optional().default(1),
    limit: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]).transform(val => parseInt(val, 10)).optional().default(10),
    status: zod_1.z.string().optional(),
    customerId: zod_1.z.string().uuid().optional(),
    saleId: zod_1.z.string().uuid().optional(),
    sortBy: zod_1.z.enum(['createdAt', 'totalRefund', 'returnNumber']).optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).optional(),
    startDate: zod_1.z.string().or(zod_1.z.date()).optional(),
    endDate: zod_1.z.string().or(zod_1.z.date()).optional(),
});
//# sourceMappingURL=return.dto.js.map